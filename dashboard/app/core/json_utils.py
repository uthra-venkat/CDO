import json
import re
from typing import Dict


def get_empty_schema() -> Dict:
    return {
        "summary": "",
        "key_decisions": [],
        "action_items": [],
        "risks": [],
        "escalations": [],
        "attendees_mentioned": [],
        "sentiment": "Unknown",
        "topics": [],
    }


def is_valid_output(data: Dict) -> bool:
    return isinstance(data, dict) and bool(data.get("summary"))


def _extract_str(v) -> str:
    if isinstance(v, str):
        return v
    if isinstance(v, dict):
        for key in ("text", "description", "content", "detail", "issue", "risk",
                    "decision", "escalation", "item", "title", "value", "name"):
            if key in v and v[key]:
                return str(v[key])
        return " | ".join(str(val) for val in v.values() if val)
    return str(v)


def enforce_schema(data: Dict) -> Dict:
    schema = get_empty_schema()
    if not isinstance(data, dict):
        return schema

    schema["summary"] = str(data.get("summary", ""))

    for field in ["key_decisions", "risks", "escalations", "attendees_mentioned", "topics"]:
        value = data.get(field, [])
        schema[field] = [_extract_str(v) for v in value if v] if isinstance(value, list) else []

    action_items = data.get("action_items", [])
    cleaned = []
    if isinstance(action_items, list):
        for item in action_items:
            if isinstance(item, dict):
                cleaned.append({
                    "action": str(item.get("action", "")),
                    "owner": str(item.get("owner", "Unknown")),
                    "due": str(item.get("due", "Not specified")),
                })
    schema["action_items"] = cleaned

    sentiment = str(data.get("sentiment", "Unknown"))
    schema["sentiment"] = sentiment if sentiment in ("Positive", "Neutral", "Negative") else "Unknown"
    return schema


def clean_json_response(raw: str) -> str:
    cleaned = raw.strip()
    cleaned = re.sub(r"```json", "", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"```", "", cleaned)
    cleaned = re.sub(r",\s*}", "}", cleaned)
    cleaned = re.sub(r",\s*]", "]", cleaned)
    return cleaned.strip()


def safe_json_parse(raw: str) -> Dict:
    try:
        return enforce_schema(json.loads(clean_json_response(raw)))
    except Exception as e:
        print(f"[json] Parse failed: {e} — raw snippet: {raw[:200]!r}")
        return get_empty_schema()
