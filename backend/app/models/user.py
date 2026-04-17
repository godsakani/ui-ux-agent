from datetime import datetime, timezone


def user_doc(email: str, name: str, hashed_password: str) -> dict:
    """Create a new user document for MongoDB."""
    return {
        "email": email,
        "name": name,
        "hashed_password": hashed_password,
        "created_at": datetime.now(timezone.utc),
        "updated_at": datetime.now(timezone.utc),
    }


def user_response(user: dict) -> dict:
    """Convert a MongoDB user document to a safe response dict."""
    return {
        "id": str(user["_id"]),
        "email": user["email"],
        "name": user["name"],
        "created_at": user["created_at"].isoformat(),
    }
