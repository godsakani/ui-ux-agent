"""
Figma API routes.

All endpoints require authentication and a Figma personal access token
stored in the user's profile (encrypted). If no token is configured,
a 400 error is returned directing the user to set one in settings.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from typing import Optional
from app.database import get_db
from app.middleware.auth import get_current_user
from app.services.crypto_service import decrypt_value
from app.services.figma_service import (
    get_file_info,
    get_pages,
    get_components,
    get_design_tokens,
    export_node,
    download_export,
    FigmaAPIError,
)
from app.services.file_service import upload_file

router = APIRouter()


async def _get_figma_token(current_user: dict) -> str:
    """Extract and decrypt the user's Figma token, or raise 400."""
    encrypted = current_user.get("figma_token_encrypted")
    if not encrypted:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No Figma token configured. Add one in Settings.",
        )
    try:
        return decrypt_value(encrypted)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Figma token could not be decrypted. Please re-enter it in Settings.",
        )


@router.get("/file/{file_key}")
async def figma_file_info(
    file_key: str, current_user: dict = Depends(get_current_user)
):
    """Get Figma file metadata."""
    token = await _get_figma_token(current_user)
    try:
        return await get_file_info(file_key, token)
    except FigmaAPIError as e:
        raise HTTPException(status_code=e.status_code, detail=e.detail)


@router.get("/file/{file_key}/pages")
async def figma_pages(file_key: str, current_user: dict = Depends(get_current_user)):
    """List all pages in a Figma file."""
    token = await _get_figma_token(current_user)
    try:
        pages = await get_pages(file_key, token)
        return {"pages": pages}
    except FigmaAPIError as e:
        raise HTTPException(status_code=e.status_code, detail=e.detail)


@router.get("/file/{file_key}/components")
async def figma_components(
    file_key: str, current_user: dict = Depends(get_current_user)
):
    """List published components in a Figma file."""
    token = await _get_figma_token(current_user)
    try:
        components = await get_components(file_key, token)
        return {"components": components}
    except FigmaAPIError as e:
        raise HTTPException(status_code=e.status_code, detail=e.detail)


@router.get("/file/{file_key}/tokens")
async def figma_design_tokens(
    file_key: str, current_user: dict = Depends(get_current_user)
):
    """Extract design tokens (colors, typography) from a Figma file."""
    token = await _get_figma_token(current_user)
    try:
        return await get_design_tokens(file_key, token)
    except FigmaAPIError as e:
        raise HTTPException(status_code=e.status_code, detail=e.detail)


class ExportRequest(BaseModel):
    node_id: str
    format: str = "png"
    scale: int = 2


@router.post("/file/{file_key}/export")
async def figma_export(
    file_key: str,
    data: ExportRequest,
    current_user: dict = Depends(get_current_user),
):
    """Export a Figma node as an image and store it in GridFS.

    Returns the GridFS file metadata (file_id, url, etc.) so the
    exported image can be used as a chat attachment or displayed
    in the Figma panel.
    """
    token = await _get_figma_token(current_user)
    user_id = str(current_user["_id"])
    db = get_db()

    try:
        image_bytes, content_type = await download_export(
            file_key, data.node_id, token, data.format, data.scale
        )
    except FigmaAPIError as e:
        raise HTTPException(status_code=e.status_code, detail=e.detail)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

    # Store in GridFS
    filename = f"figma-{file_key}-{data.node_id.replace(':', '-')}.{data.format}"
    try:
        file_meta = await upload_file(db, image_bytes, filename, content_type, user_id)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

    return file_meta
