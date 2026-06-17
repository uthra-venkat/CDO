from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class EscalationItem(BaseModel):
    type: str
    title: str
    from_name: str = Field(alias="from")
    date: str
    keywords: List[str]
    preview: str

    model_config = {"populate_by_name": True}


class ActionItem(BaseModel):
    source: str
    from_name: Optional[str] = Field(None, alias="from")
    preview: str

    model_config = {"populate_by_name": True}


class DecisionItem(BaseModel):
    source: str
    from_name: Optional[str] = Field(None, alias="from")
    preview: str

    model_config = {"populate_by_name": True}


class MeetingItem(BaseModel):
    subject: str
    description: str
    attendees: List[str]
    start: str
    end: str
    date_str: str
    time_str: str
    status: str
    join_url: Optional[str]


class MessageItem(BaseModel):
    subject: str
    sender: str
    received_at: str
    preview: str


class UpcomingMeeting(BaseModel):
    subject: str
    date_str: str
    time_str: str
    attendees: List[str]
    description: str
    join_url: Optional[str]


class TranscriptAnalysis(BaseModel):
    summary: str
    key_decisions: List[str]
    action_items: List[Dict[str, Any]]
    risks: List[str]
    escalations: List[str]
    attendees_mentioned: List[str]
    sentiment: str
    topics: List[str]

class SearchRequest(BaseModel):
    query: str