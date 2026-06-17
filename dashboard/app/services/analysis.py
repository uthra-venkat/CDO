from datetime import datetime, timedelta, timezone
from typing import Dict, List, Tuple, Optional
from app.config import ESCALATION_KEYWORDS, ACTION_KEYWORDS, DECISION_KEYWORDS


def categorize_messages(msg: Dict) -> str:
    sender = (msg.get('from', {}).get('emailAddress', {}).get('name', 'Unknown')).lower()
    mail_address = (msg.get('from', {}).get('emailAddress', {}).get('address', 'Unknown')).lower()
    subject = msg.get('subject', '(No subject)').lower()

    approval_keywords = [
        "approval", "approve", "request", "pending", "access request", "permission",
        "authorization", "review required", "action required",
    ]
    approval_senders = ["internal-tools support"]

    quality_keywords = ["metrics", "report", "sla", "dashboard", "quality", "kpi", "performance", "audit"]

    low_priority_keywords = [
        "newsletter", "marketing", "promotion", "promo", "advertisement", "campaign",
        "unsubscribe", "notification", "automated", "digest",
    ]
    low_priority_address = ["noreply", "no-reply", "donotreply"]
    low_priority_senders = [
        "global hrbp", "oneprodapt updates", "hr portal", "sharepoint online",
        "marketing", "talent development",
    ]
    completed_keywords = ["resolved", "cancelled", "approved", "completed", "closed"]

    if (
        (any(word in subject for word in approval_keywords)
         or any(word in sender for word in approval_senders))
        and not any(word in subject for word in completed_keywords)
    ):
        return "APPROVAL"

    if any(word in subject for word in quality_keywords):
        return "QUALITY & METRICS"

    if (
        any(word in subject for word in low_priority_keywords)
        or any(word in sender for word in low_priority_senders)
        or any(word in subject for word in completed_keywords)
        or any(word in mail_address for word in low_priority_address)
    ):
        return "LOW PRIORITY"

    return "GENERAL"


def detect_escalations(events: List[Dict], messages: List[Dict]) -> List[Dict]:
    out = []
    for msg in messages:
        category = categorize_messages(msg)
        text = ((msg.get('subject') or '') + ' ' + (msg.get('bodyPreview') or '')).lower()
        found = [kw for kw in ESCALATION_KEYWORDS if kw in text]
        if found and category != "LOW PRIORITY":
            out.append({
                'type': 'MESSAGE',
                'title': msg.get('subject', '(No subject)'),
                'from': msg.get('from', {}).get('emailAddress', {}).get('name', 'Unknown'),
                'date': msg.get('receivedDateTime', ''),
                'keywords': found,
                'preview': (msg.get('bodyPreview') or '')[:120],
            })
    for ev in events:
        text = ((ev.get('subject') or '') + ' ' + (ev.get('bodyPreview') or '')).lower()
        found = [kw for kw in ESCALATION_KEYWORDS if kw in text]
        if found:
            out.append({
                'type': 'MEETING',
                'title': ev.get('subject', '(No title)'),
                'from': '',
                'date': ev.get('start', {}).get('dateTime', ''),
                'keywords': found,
                'preview': (ev.get('bodyPreview') or '')[:120],
            })
    return sorted(out, key=lambda x: x['date'], reverse=True)


def extract_actions(events: List[Dict], messages: List[Dict]) -> List[Dict]:
    out = []
    for msg in messages:
        now_dt = datetime.now(timezone.utc)
        received_dateTime = msg.get('receivedDateTime')
        received_date = datetime.strptime(received_dateTime, "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc)
        category = categorize_messages(msg)
        time_diff = now_dt - received_date

        if category == "APPROVAL" and time_diff > timedelta(days=2):
            out.append({
                'source': msg.get('subject', ''),
                'from': msg.get('from', {}).get('emailAddress', {}).get('name', ''),
                'preview': (msg.get('bodyPreview') or '')[:150],
                'reason': "Approval Overdue",
            })

        if any(kw in (msg.get('bodyPreview') or '').lower() for kw in ACTION_KEYWORDS):
            out.append({
                'source': msg.get('subject', ''),
                'from': msg.get('from', {}).get('emailAddress', {}).get('name', ''),
                'preview': (msg.get('bodyPreview') or '')[:150],
            })
    for ev in events:
        if any(kw in (ev.get('bodyPreview') or '').lower() for kw in ACTION_KEYWORDS):
            out.append({
                'source': ev.get('subject', ''),
                'from': '',
                'preview': (ev.get('bodyPreview') or '')[:150],
            })
    return out


def extract_decisions(events: List[Dict], messages: List[Dict]) -> List[Dict]:
    out = []
    for msg in messages:
        if any(kw in (msg.get('bodyPreview') or '').lower() for kw in DECISION_KEYWORDS):
            out.append({
                'source': msg.get('subject', ''),
                'from': msg.get('from', {}).get('emailAddress', {}).get('name', ''),
                'preview': (msg.get('bodyPreview') or '')[:150],
            })
    for ev in events:
        if any(kw in (ev.get('bodyPreview') or '').lower() for kw in DECISION_KEYWORDS):
            out.append({
                'source': ev.get('subject', ''),
                'from': '',
                'preview': (ev.get('bodyPreview') or '')[:150],
            })
    return out


def _compute_meeting_status(
    start_raw: str, end_raw: str, now: datetime
) -> Tuple[str, Optional[datetime], Optional[datetime]]:
    try:
        start_dt = datetime.fromisoformat(start_raw)
        end_dt = datetime.fromisoformat(end_raw)
        if end_dt < now:
            return "Completed", start_dt, end_dt
        elif start_dt <= now <= end_dt:
            return "On-going", start_dt, end_dt
        else:
            return "Upcoming", start_dt, end_dt
    except Exception:
        return "Unknown", None, None
