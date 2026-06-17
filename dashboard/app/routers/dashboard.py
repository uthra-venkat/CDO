from datetime import datetime
from fastapi import APIRouter
from app import state

router = APIRouter()


@router.get("/api/stats")
def stats():
    print("[api] GET /api/stats")
    return {
        "meetings": len(state.get_events()),
        "messages": len(state.get_messages()),
        "escalations": len(state.get_escalations()),
        "actions": len(state.get_actions()),
        "decisions": len(state.get_decisions()),
    }


@router.get("/api/executive")
def executive():
    print("[api] GET /api/executive")
    now = datetime.now()
    upcoming_today = []

    for ev in state.get_events():
        start_raw = ev.get('start', {}).get('dateTime', '')
        try:
            start_dt = datetime.fromisoformat(start_raw)
            if start_dt.date() == now.date() and start_dt > now:
                join_url = (
                    ev.get("onlineMeeting", {}).get("joinUrl")
                    or ev.get("webLink")
                )
                attendees = [
                    a.get('emailAddress', {}).get('name', '')
                    for a in ev.get('attendees', [])
                ]
                upcoming_today.append({
                    "sort_key": start_dt,
                    "subject": ev.get('subject', '(No title)'),
                    "date_str": start_dt.strftime("%d %b %Y"),
                    "time_str": start_dt.strftime("%I:%M %p"),
                    "attendees": attendees,
                    "description": (ev.get('bodyPreview') or '')[:200],
                    "join_url": join_url,
                })
        except Exception:
            pass

    upcoming_today.sort(key=lambda x: x.pop("sort_key"))

    return {
        "escalations": state.get_escalations(),
        "upcoming_today": upcoming_today,
    }


@router.get("/api/analysis")
def analysis():
    print("[api] GET /api/analysis")
    return {
        "actions": state.get_actions(),
        "decisions": state.get_decisions(),
        "escalations": state.get_escalations(),
    }
