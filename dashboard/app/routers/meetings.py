from datetime import datetime
from fastapi import APIRouter
from app import state
from app.services.analysis import _compute_meeting_status

router = APIRouter()


@router.get("/api/meetings")
def meetings():
    print("[api] GET /api/meetings")
    now = datetime.now()
    result = []

    sorted_events = sorted(
        state.get_events(),
        key=lambda ev: ev.get('start', {}).get('dateTime', ''),
        reverse=True,
    )

    for ev in sorted_events:
        start_raw = ev.get('start', {}).get('dateTime', '')
        end_raw = ev.get('end', {}).get('dateTime', '')
        status, start_dt, end_dt = _compute_meeting_status(start_raw, end_raw, now)

        if start_dt and end_dt:
            date_str = start_dt.strftime("%d %b %Y")
            time_str = f"{start_dt.strftime('%I:%M %p')} - {end_dt.strftime('%I:%M %p')}"
        else:
            date_str = "Unknown Date"
            time_str = "Unknown Time"

        attendees = [
            a.get('emailAddress', {}).get('name', '')
            for a in ev.get('attendees', [])
        ]

        online = ev.get("onlineMeeting") or {}
        join_url = online.get("joinUrl") or ev.get("webLink")

        result.append({
            "subject": ev.get('subject', '(No title)'),
            "description": (ev.get('bodyPreview') or 'No description available.')[:400],
            "attendees": attendees,
            "start": start_raw,
            "end": end_raw,
            "date_str": date_str,
            "time_str": time_str,
            "status": status,
            "join_url": join_url,
        })

    return {"meetings": result}
