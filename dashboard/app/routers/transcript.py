from datetime import datetime
from typing import Optional
from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from app.config import GEMINI_API_KEY, GEMINI_MODEL, MIN_WORD_THRESHOLD
from app.services.gemini import summarize_transcript

router = APIRouter()


@router.post("/api/analyze-transcript")
async def analyze_transcript(
    file: UploadFile = File(...),
    meeting_name: Optional[str] = Form(None),
):
    print(f"[api] POST /api/analyze-transcript — file: {file.filename}, meeting: {meeting_name!r}")

    if not GEMINI_API_KEY:
        print("[api] Rejected: GEMINI_API_KEY not set")
        raise HTTPException(status_code=400, detail="GEMINI_API_KEY not configured.")

    if file.content_type not in ("text/plain", "text/vtt") and not (
        file.filename or ""
    ).endswith((".txt", ".vtt")):
        print(f"[api] Rejected: unsupported file type {file.content_type!r}")
        raise HTTPException(status_code=422, detail="Only .txt and .vtt files are accepted.")

    content = await file.read()
    transcript = content.decode("utf-8", errors="ignore")

    if len(transcript.split()) < MIN_WORD_THRESHOLD:
        print(f"[api] Rejected: transcript too short ({len(transcript.split())} words)")
        raise HTTPException(status_code=422, detail="Transcript too short to analyze.")

    result = summarize_transcript(transcript, GEMINI_API_KEY)
    title = meeting_name or file.filename or "Untitled"
    print(f"[api] Transcript analysis complete for '{title}'")

    return {
        "meeting_name": title,
        "analyzed_at": datetime.now().isoformat(),
        "model": GEMINI_MODEL,
        "analysis": result,
    }
