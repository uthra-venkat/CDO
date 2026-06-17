from typing import List
from app.config import CHUNK_SIZE, CHUNK_OVERLAP, ESCALATION_KEYWORDS, ACTION_KEYWORDS, DECISION_KEYWORDS


def chunk_text(text: str, size: int = CHUNK_SIZE, overlap: int = CHUNK_OVERLAP) -> List[str]:
    chunks, start = [], 0
    while start < len(text):
        chunks.append(text[start: start + size])
        start += size - overlap
    return chunks


def build_prompt(chunk: str) -> str:
    escalation_hints = ', '.join(ESCALATION_KEYWORDS)
    action_hints = ', '.join(ACTION_KEYWORDS)
    decision_hints = ', '.join(DECISION_KEYWORDS)

    return f"""
You are an expert Chief Delivery Officer (CDO) assistant analyzing a meeting transcript.

The transcript is structured as:
<Speaker Name>: <spoken content>

Instructions:
- Use speaker names to identify attendees and assign ownership
- Focus only on meaningful delivery-related content
- Ignore filler words and scheduling chatter

---
KEYWORD HINTS (signals, not rules):
Use the lists below to spot phrases worth examining more closely.
A keyword's presence alone does NOT mean the item qualifies — always read the surrounding
dialogue and judge the speaker's actual intent before classifying.

  Escalation signals : {escalation_hints}
  Action-item signals: {action_hints}
  Decision signals   : {decision_hints}

HOW TO USE THESE SIGNALS:
1. When a signal word appears, read the full conversational context around it.
2. Decide whether the speaker's intent genuinely matches the category definition below.
3. Reject false positives — examples of what does NOT qualify:
   - "there is no risk here"          → NOT an escalation
   - "I haven't decided yet"          → NOT a key decision
   - "we should probably look at it"  → NOT an action item (no owner, no commitment)
   - "good challenge to have"         → NOT an escalation (positive framing)
4. Capture true positives even without signal words when intent is unambiguous:
   - "John will send the updated plan by Friday" → action item (clear owner + deadline)
   - "The timeline has slipped three weeks with no recovery plan" → escalation
   - "We're going forward with vendor A" → key decision (committed direction)

CATEGORY DEFINITIONS:
- Escalation : A situation requiring senior attention — a real blocker, unresolved risk,
               or potential impact on delivery.
- Action item: A clear, committed next step with an identifiable owner.
- Key decision: A finalized agreement or approved direction the team has committed to.
- Risk       : A potential future problem raised during the meeting.
---

STRICT RULES:
- Extract ONLY explicitly stated facts
- Do NOT infer or hallucinate content not present in the transcript
- If owner is unclear, use "Unknown"
- If deadline is not mentioned, use "Not specified"
- Extract attendees ONLY from speaker names in the transcript

Return ONLY valid JSON. DO NOT include markdown. Ensure all fields exist.

{{
  "summary": "...",
  "key_decisions": [],
  "action_items": [{{"action": "", "owner": "", "due": ""}}],
  "risks": [],
  "escalations": [],
  "attendees_mentioned": [],
  "sentiment": "Positive | Neutral | Negative",
  "topics": []
}}

TRANSCRIPT:
{chunk}
"""
