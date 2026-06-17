from fastapi import APIRouter
from app.config import GEMINI_API_KEY, GEMINI_MODEL
from app.data.loader import load_json

router = APIRouter()


@router.get("/api/health")
def health():
    print("[api] GET /api/health")
    return {
        "status": "ok",
        "events_ok": load_json('events.json') is not None,
        "messages_ok": load_json('messages.json') is not None,
        "gemini_key_configured": bool(GEMINI_API_KEY),
        "gemini_model": GEMINI_MODEL,
    }
