"""
Async Figma REST API service.

Ported from the CLI script at ui-ux-agent/scripts/figma_api.py.
All requests use httpx async client. The Figma personal access token
is passed per-call (loaded from the user's profile by the route layer).
"""

import httpx

BASE_URL = "https://api.figma.com"
REQUEST_TIMEOUT = 30.0


class FigmaAPIError(Exception):
    """Raised when the Figma API returns an error."""

    def __init__(self, status_code: int, detail: str):
        self.status_code = status_code
        self.detail = detail
        super().__init__(f"Figma API {status_code}: {detail}")


async def _api_get(endpoint: str, token: str, params: dict | None = None) -> dict:
    """Authenticated GET request to the Figma API.

    Args:
        endpoint: API path (e.g. "/v1/files/ABC123").
        token: Figma personal access token.
        params: Optional query parameters — httpx handles URL-encoding.
    """
    url = f"{BASE_URL}{endpoint}"
    headers = {"X-Figma-Token": token}

    async with httpx.AsyncClient(timeout=REQUEST_TIMEOUT) as client:
        response = await client.get(url, headers=headers, params=params)

    if response.status_code != 200:
        raise FigmaAPIError(
            response.status_code,
            response.text[:500],
        )

    return response.json()


def _extract_frames(page_node: dict) -> list[dict]:
    """Extract top-level frames/groups from a page node.

    These are the renderable children (FRAME, COMPONENT, GROUP, etc.)
    that the Figma images API can export. Pages (CANVAS nodes) themselves
    are not directly exportable.
    """
    frames = []
    for child in page_node.get("children", []):
        node_type = child.get("type", "")
        # Include renderable node types
        if node_type in (
            "FRAME",
            "COMPONENT",
            "COMPONENT_SET",
            "GROUP",
            "SECTION",
            "INSTANCE",
            "VECTOR",
            "RECTANGLE",
            "ELLIPSE",
            "TEXT",
        ):
            frames.append(
                {
                    "id": child.get("id", ""),
                    "name": child.get("name", "Unnamed"),
                    "type": node_type,
                }
            )
    return frames


async def get_file_info(file_key: str, token: str) -> dict:
    """Get file metadata (name, lastModified, version, page count).

    Uses depth=2 to include top-level frames within each page, since
    pages (CANVAS nodes) are not directly exportable via the Figma
    images API — only frames within them are.

    Returns:
        {
            "name": str,
            "last_modified": str,
            "version": str,
            "page_count": int,
            "pages": [
                {
                    "id": str,
                    "name": str,
                    "frames": [{"id": str, "name": str, "type": str}, ...]
                },
                ...
            ]
        }
    """
    data = await _api_get(f"/v1/files/{file_key}?depth=2", token)
    pages_raw = data.get("document", {}).get("children", [])

    return {
        "name": data.get("name", "Unknown"),
        "last_modified": data.get("lastModified", "Unknown"),
        "version": data.get("version", "Unknown"),
        "page_count": len(pages_raw),
        "pages": [
            {
                "id": p.get("id", ""),
                "name": p.get("name", "Unnamed"),
                "frames": _extract_frames(p),
            }
            for p in pages_raw
        ],
    }


async def get_pages(file_key: str, token: str) -> list[dict]:
    """List all pages in the file with their top-level frames.

    Returns list of {"id": str, "name": str, "frames": [...]}.
    """
    data = await _api_get(f"/v1/files/{file_key}?depth=2", token)
    pages_raw = data.get("document", {}).get("children", [])
    return [
        {
            "id": p.get("id", ""),
            "name": p.get("name", "Unnamed"),
            "frames": _extract_frames(p),
        }
        for p in pages_raw
    ]


async def get_components(file_key: str, token: str) -> list[dict]:
    """List published components in the file.

    Returns list of component dicts with name, description, node_id, etc.
    Components must be published to the team library to appear.
    """
    data = await _api_get(f"/v1/files/{file_key}/components", token)
    raw = data.get("meta", {}).get("components", [])

    return [
        {
            "name": c.get("name", "Unnamed"),
            "description": c.get("description", ""),
            "node_id": c.get("node_id", ""),
            "containing_frame": c.get("containing_frame", {}).get("name", ""),
        }
        for c in raw
    ]


def _extract_colors(node: dict, colors: dict | None = None) -> dict:
    """Recursively extract unique solid fill colors from a node tree."""
    if colors is None:
        colors = {}

    for fill in node.get("fills", []):
        if fill.get("type") == "SOLID" and fill.get("visible", True):
            c = fill.get("color", {})
            r = int(c.get("r", 0) * 255)
            g = int(c.get("g", 0) * 255)
            b = int(c.get("b", 0) * 255)
            hex_color = f"#{r:02X}{g:02X}{b:02X}"
            name = node.get("name", "unnamed")
            if hex_color not in colors:
                colors[hex_color] = name

    for child in node.get("children", []):
        _extract_colors(child, colors)

    return colors


def _extract_text_styles(node: dict, styles: list | None = None) -> list:
    """Recursively extract unique text styles from a node tree."""
    if styles is None:
        styles = []

    if node.get("type") == "TEXT":
        style = node.get("style", {})
        info = {
            "name": node.get("name", "unnamed"),
            "fontFamily": style.get("fontFamily", "unknown"),
            "fontSize": style.get("fontSize", 0),
            "fontWeight": style.get("fontWeight", 400),
            "lineHeightPx": style.get("lineHeightPx", 0),
            "letterSpacing": style.get("letterSpacing", 0),
        }
        key = (info["fontFamily"], info["fontSize"], info["fontWeight"])
        existing = [(s["fontFamily"], s["fontSize"], s["fontWeight"]) for s in styles]
        if key not in existing:
            styles.append(info)

    for child in node.get("children", []):
        _extract_text_styles(child, styles)

    return styles


async def get_design_tokens(file_key: str, token: str) -> dict:
    """Extract design tokens (colors and typography) from the file.

    Returns:
        {
            "file_name": str,
            "colors": [{"hex": str, "name": str}, ...],
            "text_styles": [{"name", "fontFamily", "fontSize", ...}, ...]
        }
    """
    data = await _api_get(f"/v1/files/{file_key}?depth=3", token)
    document = data.get("document", {})

    colors_map = _extract_colors(document)
    colors = [
        {"hex": hex_val, "name": name} for hex_val, name in sorted(colors_map.items())
    ]

    text_styles = _extract_text_styles(document)
    text_styles.sort(key=lambda s: s["fontSize"], reverse=True)

    return {
        "file_name": data.get("name", "Unknown"),
        "colors": colors,
        "text_styles": text_styles,
    }


async def export_node(
    file_key: str,
    node_id: str,
    token: str,
    fmt: str = "png",
    scale: int = 2,
) -> dict:
    """Export a Figma node as an image.

    Args:
        file_key: The Figma file key.
        node_id: The node ID to export (e.g. "123:456").
        token: Figma personal access token.
        fmt: Image format — "png", "svg", or "pdf".
        scale: Export scale factor (1-4).

    Returns:
        {
            "node_id": str,
            "format": str,
            "scale": int,
            "image_url": str   # Temporary Figma CDN URL (valid ~14 days)
        }
    """
    if fmt not in ("png", "svg", "pdf"):
        raise ValueError(f"Invalid format '{fmt}'. Use png, svg, or pdf.")
    if scale not in (1, 2, 3, 4):
        raise ValueError("Scale must be 1, 2, 3, or 4.")

    endpoint = f"/v1/images/{file_key}"
    params = {"ids": node_id, "format": fmt, "scale": str(scale)}
    data = await _api_get(endpoint, token, params=params)

    images = data.get("images", {})
    # Figma may return the key with different formatting (e.g. "0:1" vs "0%3A1")
    # Try exact match first, then try all values
    image_url = images.get(node_id)
    if not image_url:
        # Fallback: grab the first non-null image URL from the response
        for key, url in images.items():
            if url:
                image_url = url
                break

    if not image_url:
        raise FigmaAPIError(
            400,
            f"Could not export node {node_id}. Pages (CANVAS nodes) cannot be exported directly — export a specific frame within the page instead.",
        )

    return {
        "node_id": node_id,
        "format": fmt,
        "scale": scale,
        "image_url": image_url,
    }


async def download_export(
    file_key: str,
    node_id: str,
    token: str,
    fmt: str = "png",
    scale: int = 2,
) -> tuple[bytes, str]:
    """Export a node and download the actual image bytes.

    Returns (image_bytes, content_type).
    Used when storing exports in GridFS.
    """
    export_result = await export_node(file_key, node_id, token, fmt, scale)
    image_url = export_result["image_url"]

    content_type_map = {
        "png": "image/png",
        "svg": "image/svg+xml",
        "pdf": "application/pdf",
    }

    async with httpx.AsyncClient(timeout=60.0) as client:
        response = await client.get(image_url)

    if response.status_code != 200:
        raise FigmaAPIError(
            response.status_code,
            f"Failed to download export from Figma CDN: {response.status_code}",
        )

    return response.content, content_type_map.get(fmt, "application/octet-stream")
