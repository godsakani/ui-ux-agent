import json
import httpx
from pathlib import Path
from app.config import get_settings
from app.database import get_db
from app.services.crypto_service import decrypt_value
from app.services.file_service import get_file_as_base64

# Base path to skill files (relative to backend/app/)
SKILLS_DIR = Path(__file__).parent.parent / "skills"

# Maps task types to the reference files that should be loaded for context.
# Only relevant references are loaded (progressive disclosure).
TASK_REFERENCE_MAP = {
    "wireframe": ["wireframing.md", "design-systems.md", "fabricjs-design.md"],
    "user_flow": ["user-flows.md"],
    "design_system": ["design-systems.md", "fabricjs-design.md"],
    "design_review": ["design-review.md", "design-review-analysis.md"],
    "design_edit": ["design-editing.md", "fabricjs-design.md"],
    "accessibility": ["accessibility.md", "accessibility-review.md"],
    "documentation": ["document-specifications.md"],
    "figma": ["figma.md"],
    "competitive_analysis": ["competitive-analysis.md"],
    "general": ["fabricjs-design.md"],
}

# Human-friendly labels for task types
TASK_TYPE_LABELS = {
    "wireframe": "Wireframe & Layout",
    "user_flow": "User Flow & Journey Map",
    "design_system": "Design System & Tokens",
    "design_review": "Design Review & Critique",
    "design_edit": "Edit & Fix Design",
    "accessibility": "Accessibility Audit",
    "documentation": "Design Specification",
    "figma": "Figma Workflow",
    "competitive_analysis": "Competitive Analysis",
    "general": "General Design Chat",
}

# Full task type metadata — single source of truth for frontend + backend
TASK_TYPE_META = {
    "wireframe": {
        "label": "Wireframe & Layout",
        "description": "Create wireframes, page layouts, and component structures.",
        "color": "yellow",
    },
    "user_flow": {
        "label": "User Flow & Journey",
        "description": "Map user flows, journey maps, and navigation architecture.",
        "color": "blue",
    },
    "design_system": {
        "label": "Design System",
        "description": "Plan design tokens, color palettes, typography, and spacing.",
        "color": "cyan",
    },
    "design_review": {
        "label": "Design Review",
        "description": "Get heuristic evaluation and critique of existing designs.",
        "color": "red",
    },
    "design_edit": {
        "label": "Edit & Fix Design",
        "description": "Audit and fix issues in existing designs systematically.",
        "color": "orange",
    },
    "accessibility": {
        "label": "Accessibility Audit",
        "description": "WCAG compliance check, accessibility testing and reporting.",
        "color": "green",
    },
    "documentation": {
        "label": "Design Specification",
        "description": "Create formal design specs and developer handoff documents.",
        "color": "purple",
    },
    "figma": {
        "label": "Figma Workflow",
        "description": "Figma best practices, API integration, and plugin guidance.",
        "color": "pink",
    },
    "competitive_analysis": {
        "label": "Competitive Analysis",
        "description": "Analyze competitor UIs, identify patterns and opportunities.",
        "color": "teal",
    },
    "general": {
        "label": "General Chat",
        "description": "Open-ended conversation about UI/UX design topics.",
        "color": "gray",
    },
}


def load_skill_file(filename: str) -> str:
    """Load a skill file's content by filename."""
    filepath = SKILLS_DIR / filename
    if filepath.exists():
        return filepath.read_text(encoding="utf-8")
    return ""


def load_system_prompt(task_type: str = "general") -> str:
    """Build the system prompt from SKILL.md + relevant reference files."""
    # Always load the main SKILL.md
    system_prompt = load_skill_file("SKILL.md")

    # Load task-specific references
    ref_files = TASK_REFERENCE_MAP.get(task_type, [])
    for ref_file in ref_files:
        content = load_skill_file(f"references/{ref_file}")
        if content:
            system_prompt += f"\n\n---\n\n# Reference: {ref_file}\n\n{content}"

    return system_prompt


async def _build_multimodal_message(
    message: dict, attachments: list[dict] | None = None
) -> dict:
    """Convert a user message + attachments into multimodal format.

    If the message has image attachments, the content becomes an array:
      [
        {"type": "image_url", "image_url": {"url": "data:image/png;base64,..."}},
        {"type": "text", "text": "the user message"}
      ]

    Non-user messages or messages without attachments are returned as-is.
    """
    if message.get("role") != "user" or not attachments:
        return message

    db = get_db()
    content_parts = []

    for attachment in attachments:
        file_id = attachment.get("file_id")
        content_type = attachment.get("content_type", "")

        # Only include images in multimodal content
        if not content_type.startswith("image/") or content_type == "image/svg+xml":
            continue

        result = await get_file_as_base64(db, file_id)
        if result is None:
            continue

        data_uri, _ = result
        content_parts.append({"type": "image_url", "image_url": {"url": data_uri}})

    if not content_parts:
        # No valid images — return message unchanged
        return message

    # Append the text after images
    content_parts.append({"type": "text", "text": message["content"]})

    return {"role": "user", "content": content_parts}


def resolve_user_ai_runtime(user: dict) -> tuple[str, str, str]:
    """Resolve base URL, Bearer token, and default model from the user's profile.

    Returns:
        (base_url_no_trailing_slash, bearer_token, default_model)

    Raises:
        LookupError: No API key configured.
        ValueError: Stored key could not be decrypted.
    """
    settings = get_settings()
    encrypted = user.get("ai_api_key_encrypted")
    if not encrypted:
        raise LookupError("no_ai_key")
    try:
        bearer = decrypt_value(encrypted)
    except Exception as exc:
        raise ValueError("ai_key_decrypt_failed") from exc

    provider = user.get("ai_provider") or "litellm_cmu"
    if provider == "openrouter":
        base = settings.openrouter_api_base_url.rstrip("/")
        default_model = settings.openrouter_default_model
    else:
        base = settings.litellm_base_url.rstrip("/")
        default_model = settings.litellm_default_model

    return base, bearer, default_model


async def stream_chat(
    messages: list[dict],
    task_type: str = "general",
    model: str | None = None,
    attachments: list[dict] | None = None,
    *,
    base_url: str,
    bearer_token: str,
    default_model: str,
):
    """Stream chat completions from an OpenAI-compatible endpoint (CMU or OpenRouter).

    Yields SSE-formatted strings: 'data: {...}\n\n'

    Args:
        messages: List of message dicts with 'role' and 'content'.
        task_type: The design task type to determine system prompt context.
        model: Model name to use. Falls back to default_model.
        attachments: Optional list of FileAttachment dicts for the latest
            user message. Images are embedded as base64 in multimodal format.
        base_url: API origin without trailing slash (e.g. CMU gateway or OpenRouter).
        bearer_token: Per-user API key for Authorization header.
        default_model: Fallback model when model is None.
    """
    model = model or default_model

    # Build the full message list with system prompt
    system_prompt = load_system_prompt(task_type)

    # Convert the last user message to multimodal if it has image attachments.
    # Only the latest message gets attachments; historical messages with
    # attachments were already processed when they were first sent.
    processed_messages = []
    for i, msg in enumerate(messages):
        if i == len(messages) - 1 and attachments:
            processed_messages.append(await _build_multimodal_message(msg, attachments))
        else:
            processed_messages.append(msg)

    full_messages = [{"role": "system", "content": system_prompt}] + processed_messages

    url = f"{base_url.rstrip('/')}/chat/completions"
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {bearer_token}",
    }
    payload = {
        "model": model,
        "messages": full_messages,
        "stream": True,
    }

    async with httpx.AsyncClient(timeout=120.0) as client:
        async with client.stream(
            "POST", url, json=payload, headers=headers
        ) as response:
            if response.status_code != 200:
                error_body = await response.aread()
                error_msg = json.dumps(
                    {
                        "error": f"AI service error: {response.status_code}",
                        "detail": error_body.decode(),
                    }
                )
                yield f"data: {error_msg}\n\n"
                yield "data: [DONE]\n\n"
                return

            async for line in response.aiter_lines():
                if line.startswith("data: "):
                    yield f"{line}\n\n"
                    if line.strip() == "data: [DONE]":
                        return
