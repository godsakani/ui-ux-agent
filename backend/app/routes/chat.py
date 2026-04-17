from datetime import datetime, timezone
import json
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from bson import ObjectId
from app.database import get_db
from app.middleware.auth import get_current_user
from app.schemas.chat import ChatMessageRequest, ApprovalAction
from app.services.ai_service import (
    stream_chat,
    resolve_user_ai_runtime,
    TASK_TYPE_LABELS,
    TASK_TYPE_META,
)

router = APIRouter()


@router.post("")
async def chat(
    data: ChatMessageRequest, current_user: dict = Depends(get_current_user)
):
    """Send a message and stream the AI response via SSE."""
    try:
        base_url, bearer_token, default_model = resolve_user_ai_runtime(current_user)
    except LookupError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Add your AI API key in Settings before chatting.",
        )
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="AI API key could not be decrypted. Re-enter it in Settings.",
        )

    db = get_db()
    user_id = str(current_user["_id"])

    # Get or create conversation
    if data.conversation_id:
        conversation = await db.conversations.find_one(
            {
                "_id": ObjectId(data.conversation_id),
                "user_id": user_id,
            }
        )
        if not conversation:
            conversation = None
    else:
        conversation = None

    if conversation is None:
        # Create new conversation
        conv_doc = {
            "user_id": user_id,
            "task_type": data.task_type,
            "title": data.message[:100],
            "messages": [],
            "created_at": datetime.now(timezone.utc),
            "updated_at": datetime.now(timezone.utc),
        }
        result = await db.conversations.insert_one(conv_doc)
        conversation_id = str(result.inserted_id)
        conversation = conv_doc
        conversation["_id"] = result.inserted_id
    else:
        conversation_id = str(conversation["_id"])

    # Serialize attachments (if any) for storage and AI
    attachments_data = None
    if data.attachments:
        attachments_data = [att.model_dump() for att in data.attachments]

    # Append user message
    user_msg = {
        "role": "user",
        "content": data.message,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
    if attachments_data:
        user_msg["attachments"] = attachments_data

    await db.conversations.update_one(
        {"_id": conversation["_id"]},
        {
            "$push": {"messages": user_msg},
            "$set": {"updated_at": datetime.now(timezone.utc)},
        },
    )

    # Build message history for AI
    existing_messages = conversation.get("messages", [])
    ai_messages = [
        {"role": m["role"], "content": m["content"]} for m in existing_messages
    ]
    ai_messages.append({"role": "user", "content": data.message})

    # Collect the full AI response to save to DB after streaming
    async def generate():
        full_response = ""
        async for chunk in stream_chat(
            ai_messages,
            data.task_type,
            data.model,
            attachments_data,
            base_url=base_url,
            bearer_token=bearer_token,
            default_model=default_model,
        ):
            yield chunk

            # Parse the chunk to accumulate the response content
            if chunk.startswith("data: ") and chunk.strip() != "data: [DONE]":
                try:
                    chunk_data = json.loads(chunk[6:])
                    delta = chunk_data.get("choices", [{}])[0].get("delta", {})
                    content = delta.get("content", "")
                    if content:
                        full_response += content
                except (json.JSONDecodeError, IndexError, KeyError):
                    pass

        # Save assistant message to conversation after stream completes
        if full_response:
            assistant_msg = {
                "role": "assistant",
                "content": full_response,
                "timestamp": datetime.now(timezone.utc).isoformat(),
            }
            await db.conversations.update_one(
                {"_id": conversation["_id"]},
                {
                    "$push": {"messages": assistant_msg},
                    "$set": {"updated_at": datetime.now(timezone.utc)},
                },
            )

    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Conversation-Id": conversation_id,
        },
    )


@router.get("/conversations")
async def list_conversations(current_user: dict = Depends(get_current_user)):
    """List all conversations for the current user."""
    db = get_db()
    user_id = str(current_user["_id"])

    cursor = db.conversations.find(
        {"user_id": user_id},
        {"messages": 0},  # Exclude messages for list view
    ).sort("updated_at", -1)

    conversations = []
    async for conv in cursor:
        conversations.append(
            {
                "id": str(conv["_id"]),
                "title": conv.get("title", "Untitled"),
                "task_type": conv.get("task_type", "general"),
                "task_type_label": TASK_TYPE_LABELS.get(
                    conv.get("task_type", "general"), "General"
                ),
                "created_at": conv["created_at"].isoformat(),
                "updated_at": conv["updated_at"].isoformat(),
            }
        )

    return {"conversations": conversations}


@router.get("/conversations/{conversation_id}")
async def get_conversation(
    conversation_id: str, current_user: dict = Depends(get_current_user)
):
    """Get a specific conversation with all messages."""
    db = get_db()
    user_id = str(current_user["_id"])

    conversation = await db.conversations.find_one(
        {
            "_id": ObjectId(conversation_id),
            "user_id": user_id,
        }
    )

    if not conversation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Conversation not found"
        )

    return {
        "id": str(conversation["_id"]),
        "title": conversation.get("title", "Untitled"),
        "task_type": conversation.get("task_type", "general"),
        "task_type_label": TASK_TYPE_LABELS.get(
            conversation.get("task_type", "general"), "General"
        ),
        "messages": conversation.get("messages", []),
        "created_at": conversation["created_at"].isoformat(),
        "updated_at": conversation["updated_at"].isoformat(),
    }


@router.get("/task-types")
async def get_task_types():
    """Return available task types with full metadata."""
    task_types = []
    for key, meta in TASK_TYPE_META.items():
        task_types.append(
            {
                "type": key,
                "label": meta["label"],
                "description": meta["description"],
                "color": meta["color"],
            }
        )
    return {"task_types": task_types}


@router.put("/conversations/{conversation_id}/messages/{message_index}/approve")
async def approve_message(
    conversation_id: str,
    message_index: int,
    data: ApprovalAction,
    current_user: dict = Depends(get_current_user),
):
    """Approve, reject, or request revision on an assistant message."""
    db = get_db()
    user_id = str(current_user["_id"])

    # Validate action
    valid_actions = {"approved", "rejected", "revision_requested"}
    if data.action not in valid_actions:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid action. Must be one of: {', '.join(valid_actions)}",
        )

    # Fetch conversation
    conversation = await db.conversations.find_one(
        {"_id": ObjectId(conversation_id), "user_id": user_id}
    )
    if not conversation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Conversation not found"
        )

    messages = conversation.get("messages", [])
    if message_index < 0 or message_index >= len(messages):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid message index"
        )

    target_msg = messages[message_index]
    if target_msg.get("role") != "assistant":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Can only approve/reject assistant messages",
        )

    # Update the message's approval status in MongoDB
    update_field = f"messages.{message_index}.approval_status"
    update_doc = {
        "$set": {
            update_field: data.action,
            "updated_at": datetime.now(timezone.utc),
        }
    }

    # Store feedback if provided
    if data.feedback:
        feedback_field = f"messages.{message_index}.approval_feedback"
        update_doc["$set"][feedback_field] = data.feedback

    await db.conversations.update_one({"_id": ObjectId(conversation_id)}, update_doc)

    return {
        "status": "ok",
        "message_index": message_index,
        "approval_status": data.action,
    }
