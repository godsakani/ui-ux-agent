"""
GridFS-based file storage service.
Handles upload, retrieval, and deletion of files (images, exports) in MongoDB.
"""

import base64
from datetime import datetime, timezone
from bson import ObjectId
from motor.motor_asyncio import AsyncIOMotorGridFSBucket

# Allowed image MIME types
ALLOWED_IMAGE_TYPES = {
    "image/png",
    "image/jpeg",
    "image/gif",
    "image/webp",
    "image/svg+xml",
}

# Max file size: 10 MB
MAX_FILE_SIZE = 10 * 1024 * 1024


def _get_bucket(db) -> AsyncIOMotorGridFSBucket:
    """Get or create a GridFS bucket on the given database."""
    return AsyncIOMotorGridFSBucket(db)


async def upload_file(
    db,
    file_bytes: bytes,
    filename: str,
    content_type: str,
    user_id: str,
) -> dict:
    """
    Upload a file to GridFS.

    Returns a dict with file metadata:
      { file_id, filename, content_type, size_bytes, uploaded_at, url }
    """
    if content_type not in ALLOWED_IMAGE_TYPES:
        raise ValueError(
            f"Unsupported file type: {content_type}. "
            f"Allowed: {', '.join(sorted(ALLOWED_IMAGE_TYPES))}"
        )

    if len(file_bytes) > MAX_FILE_SIZE:
        raise ValueError(
            f"File too large ({len(file_bytes)} bytes). "
            f"Max allowed: {MAX_FILE_SIZE} bytes ({MAX_FILE_SIZE // (1024 * 1024)} MB)."
        )

    bucket = _get_bucket(db)

    metadata = {
        "user_id": user_id,
        "content_type": content_type,
        "original_filename": filename,
        "uploaded_at": datetime.now(timezone.utc).isoformat(),
    }

    file_id = await bucket.upload_from_stream(
        filename,
        file_bytes,
        metadata=metadata,
    )

    return {
        "file_id": str(file_id),
        "filename": filename,
        "content_type": content_type,
        "size_bytes": len(file_bytes),
        "uploaded_at": metadata["uploaded_at"],
        "url": f"/api/files/{file_id}",
    }


async def get_file(db, file_id: str) -> tuple[bytes, dict] | None:
    """
    Retrieve a file from GridFS.

    Returns (file_bytes, metadata_dict) or None if not found.
    metadata_dict includes: content_type, original_filename, user_id, uploaded_at
    """
    bucket = _get_bucket(db)

    try:
        oid = ObjectId(file_id)
    except Exception:
        return None

    try:
        stream = await bucket.open_download_stream(oid)
    except Exception:
        return None

    file_bytes = await stream.read()
    metadata = stream.metadata or {}
    metadata["filename"] = stream.filename
    metadata["length"] = stream.length

    return file_bytes, metadata


async def get_file_as_base64(db, file_id: str) -> tuple[str, str] | None:
    """
    Retrieve a file and return it as a base64 data URI.

    Returns (data_uri, content_type) or None if not found.
    Used for embedding images in multimodal AI messages.
    """
    result = await get_file(db, file_id)
    if result is None:
        return None

    file_bytes, metadata = result
    content_type = metadata.get("content_type", "image/png")
    b64 = base64.b64encode(file_bytes).decode("utf-8")
    data_uri = f"data:{content_type};base64,{b64}"

    return data_uri, content_type


async def delete_file(db, file_id: str, user_id: str | None = None) -> bool:
    """
    Delete a file from GridFS.

    If user_id is provided, verifies ownership before deleting.
    Returns True if deleted, False if not found or not owned.
    """
    bucket = _get_bucket(db)

    try:
        oid = ObjectId(file_id)
    except Exception:
        return False

    # Check ownership if user_id is provided
    if user_id:
        try:
            stream = await bucket.open_download_stream(oid)
            metadata = stream.metadata or {}
            if metadata.get("user_id") != user_id:
                return False
        except Exception:
            return False

    try:
        await bucket.delete(oid)
        return True
    except Exception:
        return False
