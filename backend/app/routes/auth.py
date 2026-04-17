from fastapi import APIRouter, HTTPException, status
from app.database import get_db
from app.models.user import user_doc, user_response
from app.schemas.auth import (
    SignupRequest,
    LoginRequest,
    TokenResponse,
    ProfileUpdate,
)
from app.services.auth_service import (
    hash_password,
    verify_password,
    create_access_token,
)
from app.services.crypto_service import encrypt_value
from app.middleware.auth import get_current_user
from fastapi import Depends
from datetime import datetime, timezone

router = APIRouter()


@router.post("/signup", response_model=TokenResponse)
async def signup(data: SignupRequest):
    """Register a new user account."""
    db = get_db()

    # Check if email already exists
    existing = await db.users.find_one({"email": data.email})
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered",
        )

    # Create user document
    hashed = hash_password(data.password)
    doc = user_doc(email=data.email, name=data.name, hashed_password=hashed)
    result = await db.users.insert_one(doc)

    # Generate token
    user_id = str(result.inserted_id)
    token = create_access_token(user_id)

    doc["_id"] = result.inserted_id
    return TokenResponse(
        access_token=token,
        user=user_response(doc),
    )


@router.post("/login", response_model=TokenResponse)
async def login(data: LoginRequest):
    """Authenticate and return a JWT token."""
    db = get_db()

    user = await db.users.find_one({"email": data.email})
    if not user or not verify_password(data.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    token = create_access_token(str(user["_id"]))
    return TokenResponse(
        access_token=token,
        user=user_response(user),
    )


@router.get("/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    """Get the current authenticated user."""
    return user_response(current_user)


def _profile_extras(user: dict) -> dict:
    """Masked profile fields for GET/PUT profile responses."""
    has_figma_token = bool(user.get("figma_token_encrypted"))
    has_ai_key = bool(user.get("ai_api_key_encrypted"))
    ai_provider = user.get("ai_provider")
    return {
        "has_figma_token": has_figma_token,
        "has_ai_key": has_ai_key,
        "ai_provider": ai_provider,
    }


@router.get("/profile")
async def get_profile(current_user: dict = Depends(get_current_user)):
    """Get user profile with settings (sensitive values masked)."""
    return {
        **user_response(current_user),
        **_profile_extras(current_user),
    }


@router.put("/profile")
async def update_profile(
    data: ProfileUpdate, current_user: dict = Depends(get_current_user)
):
    """Update user profile settings (e.g. Figma token)."""
    db = get_db()
    update_fields = {"updated_at": datetime.now(timezone.utc)}

    if data.figma_token is not None:
        if data.figma_token == "":
            # Clear the token
            update_fields["figma_token_encrypted"] = None
        else:
            # Encrypt and store
            update_fields["figma_token_encrypted"] = encrypt_value(data.figma_token)

    if data.ai_api_key is not None:
        if data.ai_api_key == "":
            update_fields["ai_api_key_encrypted"] = None
            update_fields["ai_provider"] = None
        else:
            update_fields["ai_api_key_encrypted"] = encrypt_value(data.ai_api_key)
            update_fields["ai_provider"] = (
                data.ai_provider
                or current_user.get("ai_provider")
                or "litellm_cmu"
            )
    elif data.ai_provider is not None:
        update_fields["ai_provider"] = data.ai_provider

    await db.users.update_one(
        {"_id": current_user["_id"]},
        {"$set": update_fields},
    )

    updated = await db.users.find_one({"_id": current_user["_id"]})
    return {
        **user_response(updated),
        **_profile_extras(updated),
    }
