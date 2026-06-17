from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import state
from app.data.loader import load_json
from app.services.analysis import detect_escalations, extract_actions, extract_decisions
from app.routers import health, dashboard, meetings, messages, transcript , search
from app.search.indexing import load_documents
from app.search.embeddings import generate_embedding
from app.search.vector_store import build_index

def initialize_rag():

    docs = load_documents()

    embeddings = [
        generate_embedding(doc["content"])
        for doc in docs
    ]

    build_index(embeddings, docs)

    print(f"RAG initialized with {len(docs)} docs")

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("[startup] Loading data files...")
    er = load_json('events.json')
    mr = load_json('messages.json')
    events = er.get('value', []) if er else []
    msgs = mr.get('value', []) if mr else []
    print(f"[startup] Loaded {len(events)} events, {len(msgs)} messages")
    escalations = detect_escalations(events, msgs)
    actions = extract_actions(events, msgs)
    decisions = extract_decisions(events, msgs)
    state.set_state(events, msgs, escalations, actions, decisions)
    initialize_rag()
    print(f"[startup] Analysis ready — escalations: {len(escalations)}, actions: {len(actions)}, decisions: {len(decisions)}")
    yield
    print("[shutdown] CDO API shutting down")


app = FastAPI(title="CDO Command Center API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(dashboard.router)
app.include_router(meetings.router)
app.include_router(messages.router)
app.include_router(transcript.router)
app.include_router(search.router)
