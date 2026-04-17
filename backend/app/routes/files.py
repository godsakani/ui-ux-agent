"""
File upload, retrieval, and deletion routes.
Uses GridFS via file_service for storage.
"""

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from fastapi.responses import Response
from app.database import get_db
from app.middleware.auth import get_current_user
from app.services.file_service import (
    upload_file,
    get_file,
    delete_file,
    ALLOWED_IMAGE_TYPES,
    MAX_FILE_SIZE,
)

router = APIRouter()


@router.post("/upload")
async def upload(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user),
):
    """
    Upload an image file. Stores in MongoDB GridFS.
    Returns file metadata including a URL for retrieval.
    """
    # Validate content type
    if file.content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                f"Unsupported file type: {file.content_type}. "
                f"Allowed: {', '.join(sorted(ALLOWED_IMAGE_TYPES))}"
            ),
        )

    # Read file bytes
    file_bytes = await file.read()

    # Validate size
    if len(file_bytes) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=(
                f"File too large ({len(file_bytes)} bytes). "
                f"Max allowed: {MAX_FILE_SIZE // (1024 * 1024)} MB."
            ),
        )

    db = get_db()
    user_id = str(current_user["_id"])

    try:
        result = await upload_file(
            db,
            file_bytes=file_bytes,
            filename=file.filename or "upload",
            content_type=file.content_type,
            user_id=user_id,
        )
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )

    return result


@router.get("/{file_id}")
async def serve_file(file_id: str):
    """
    Serve a file from GridFS.
    No auth required — files are accessed by their unique ID (unguessable ObjectId).
    """
    db = get_db()
    result = await get_file(db, file_id)

    if result is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="File not found",
        )

    file_bytes, metadata = result
    content_type = metadata.get("content_type", "application/octet-stream")
    filename = metadata.get("original_filename", metadata.get("filename", "file"))

    return Response(
        content=file_bytes,
        media_type=content_type,
        headers={
            "Content-Disposition": f'inline; filename="{filename}"',
            "Cache-Control": "public, max-age=86400",  # Cache for 24h
        },
    )


@router.delete("/{file_id}")
async def remove_file(
    file_id: str,
    current_user: dict = Depends(get_current_user),
):
    """Delete a file from GridFS. Only the owner can delete."""
    db = get_db()
    user_id = str(current_user["_id"])

    deleted = await delete_file(db, file_id, user_id=user_id)

    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="File not found or not owned by you",
        )

    return {"status": "ok", "deleted": file_id}
