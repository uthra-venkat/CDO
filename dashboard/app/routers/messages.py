from fastapi import APIRouter
from app import state
from app.services.analysis import categorize_messages

router = APIRouter()


@router.get("/api/messages")
def messages_endpoint():
    print("[api] GET /api/messages")
    result = []

    for msg in state.get_messages():
        sender = msg.get('from', {}).get('emailAddress', {}).get('name', 'Unknown')
        category = categorize_messages(msg)
        result.append({
            "category": category,
            "subject": msg.get('subject', '(No subject)'),
            "sender": sender,
            "received_at": msg.get('receivedDateTime', ''),
            "preview": (msg.get('bodyPreview') or '')[:200],
        })

    return {"messages": result}
