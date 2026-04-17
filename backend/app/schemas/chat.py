from pydantic import BaseModel
from typing import Optional


class FileAttachment(BaseModel):
    """A file attached to a chat message."""

    file_id: str
    filename: str
    content_type: str
    url: str  # e.g. "/api/files/{file_id}"


class ChatMessageRequest(BaseModel):
    message: str
    conversation_id: Optional[str] = None
    task_type: str = "general"
    model: Optional[str] = None
    attachments: Optional[list[FileAttachment]] = None


class ChatMessage(BaseModel):
    role: str
    content: str


class ApprovalAction(BaseModel):
    """Request body for approving/rejecting/requesting revision on a message."""

    action: str  # "approved" | "rejected" | "revision_requested"
    feedback: Optional[str] = None  # Optional feedback for revisions/rejections
