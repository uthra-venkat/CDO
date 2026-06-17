import json
import os
from app import state

BASE_DIR = os.path.dirname(os.path.dirname(__file__))

def load_documents():
    docs = []

    # Messages
    # with open(os.path.join(BASE_DIR, "messages.json"), "r") as f:
    #     messages = json.load(f).get("value", [])

    for msg in state.get_messages():
        docs.append({
            "id": msg.get("id"),
            "type": "message",
            "content": f"""
            Subject: {msg.get('subject')}
            Body: {msg.get('bodyPreview')}
            Sender: {msg.get('from', {}).get('emailAddress', {}).get('name')},
            receivedDateTime : {msg.get('receivedDateTime')}
            """
        })

    # Events
    # with open(os.path.join(BASE_DIR, "events.json"), "r") as f:
    #     events = json.load(f).get("value", [])

    for ev in state.get_events():
        docs.append({
            "id": ev.get("id"),
            "type": "meeting",
            "content": f"""
            Subject: {ev.get('subject')}
            Description: {ev.get('bodyPreview')}
            meetingDate : {ev.get('start', {}).get('dateTime', '')}
            """
        })

    return docs