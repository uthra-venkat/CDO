from datetime import datetime
import json
import re
from app.search.retrieval import retrieve
from app.core.schemas import SearchRequest
from fastapi import APIRouter
from app import state
from app.services.analysis import _compute_meeting_status
from app.config import GEMINI_API_KEY, GEMINI_MODEL, MIN_WORD_THRESHOLD
from typing import Dict, List
from google import genai
from google.genai import types as genai_types

router = APIRouter()

def check_results(query,results):
    prompt = f"""
You are an intelligent retrieval validation assistant.

Your task is to determine which retrieved results are genuinely relevant to the user's query.

INPUTS:
1. User Query
2. Retrieved Results

Each result contains:
- id
- type
- content

Instructions:
- Carefully analyze the semantic meaning of the query.
- Evaluate whether each result is truly relevant.
- Reject loosely related or partially matching results.
- Consider:
  - intent
  - topic
  - entities
  - dates/months
  - people
  - actions
  - meeting/message context
- If the query contains a specific constraint (example: month, sender, customer, status),
  results MUST satisfy that constraint to be considered relevant.
- Return Id's and type from the results which are relevant.(i.e, result["id"] and result["type"] = "message" or "meeting")
- Do NOT return approximate matches.
- If no results are relevant, return an empty array.
- Return ONLY valid JSON in the expected output format.
- Do NOT include explanations or markdown.

QUERY:
{query}

RESULTS:
{results}

Expected Output Format:
{{
  "relevant_ids": [
  {{"id":"id1", "type":"message/meeting"}}, {{"id":"id2", "type":"message/meeting"}}]
}}"""
    print(f"[gemini] Sending request to {GEMINI_MODEL}...")
    try:
        client = genai.Client(api_key=GEMINI_API_KEY)
        response = client.models.generate_content(
            model=GEMINI_MODEL,
            contents=prompt,
            config=genai_types.GenerateContentConfig(temperature=0.2),
        )
        text = response.text or ""
        print(f"[gemini] Response received ({len(text)} chars)", text)
        return text
    except Exception as e:
        print(f"[gemini] Request failed: {e}")
        data =f"{{'error': '{e}'}}"
        return data


@router.post("/api/search")
def semantic_search(req: SearchRequest):
    try:
        results = retrieve(req.query)
        query = req.query

        llm_response = check_results (query, results)
        check = llm_response.strip()

        check = re.sub(r"```json", "", check)
        check = re.sub(r"```", "", check)

        data = json.loads(check)

        out=[]

    
        if data["relevant_ids"]:

            for result in data["relevant_ids"]:
                if result["type"] == "message":
                    for msg in state.get_messages():
                        id = msg.get("id")
                        if id == result["id"]:
                            out.append({
                                "type": result["type"],
                                "subject": msg.get('subject', '(No subject)'),
                                "sender": msg.get('from', {}).get('emailAddress', {}).get('name', 'Unknown'),
                                "received_at": msg.get('receivedDateTime', ''),
                                "preview": (msg.get('bodyPreview') or '')[:200]
                            })
                
                if result["type"] == "meeting":

                    for ev in state.get_events():
                        now = datetime.now()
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
                        id = ev.get("id")
                        if id == result["id"]:
                            out.append({
                                "type": result["type"],
                                "subject": ev.get('subject', '(No title)'),
                                "preview": (ev.get('bodyPreview') or 'No description available.')[:400],
                                "attendees": attendees,
                                "start": start_raw,
                                "end": end_raw,
                                "date_str": date_str,
                                "time_str": time_str,
                                "status": status,
                                "join_url": join_url,
                                
                            })

    except Exception as e:
        print("[Search]Error occured:",e)

    return {
        "query": req.query,
        "results": out
    }