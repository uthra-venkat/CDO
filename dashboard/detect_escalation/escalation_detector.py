"""
Escalation detection pipeline using Gemini 2.5 Flash.

DB: test_conv.db
Table: conversations
  - id               INTEGER PRIMARY KEY AUTOINCREMENT
  - conversation_data TEXT    — the email/message content
  - is_escalation     INTEGER — ground truth label (1=escalation, 0=not)
  - prediction        TEXT    — raw LLM response, populated by this script
"""

import argparse
import sqlite3
import time
import os
import re
import textwrap
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()
DB_PATH = "test_conv.db"
MODEL_NAME = "gemini-3.5-flash"
DELAY_BETWEEN_CALLS = 20  # seconds — stays under 5 RPM free tier

SYSTEM_PROMPT = textwrap.dedent("""
    You are an expert in workplace communication analysis specializing in detecting escalation intent.

    Escalation means: the sender is expressing dissatisfaction, urgency, or a desire to involve higher
    authority / management because a problem is not being resolved satisfactorily. This includes:
    - Threats to escalate ("I will have to take this to the director")
    - Expressions of frustration combined with deadline pressure
    - Repeated follow-ups signaling unresolved blockers
    - Language that implies the current contact is no longer sufficient

    NOT escalation:
    - Routine status updates or requests, even if time-sensitive
    - Politely asking for updates without implied threat or frustration
    - Informational CC-ing of management without urgency

    Respond ONLY in this exact format (no extra text):
    PREDICTION: <YES or NO>
    CONFIDENCE: <HIGH, MEDIUM, or LOW>
    REASON: <one concise sentence explaining your decision>
""").strip()


# ---------------------------------------------------------------------------
# DB helpers
# ---------------------------------------------------------------------------

def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def setup_db():
    """Create table if it doesn't exist."""
    with get_connection() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS conversations (
                id               INTEGER PRIMARY KEY AUTOINCREMENT,
                conversation_data TEXT    NOT NULL,
                is_escalation     INTEGER NOT NULL DEFAULT 0,  -- 0 or 1
                prediction        TEXT                          -- NULL until processed
            )
        """)
        conn.commit()
    print(f"[DB] Table ready at {DB_PATH}")


def seed_sample_data():
    """Insert sample rows only when the table is empty."""
    with get_connection() as conn:
        count = conn.execute("SELECT COUNT(*) FROM conversations").fetchone()[0]
        if count > 0:
            print(f"[DB] Table already has {count} rows — skipping seed.")
            return

        samples = [
            # (conversation_data, is_escalation)
            (
                "Hi Team,\n\nFollowing up on the infrastructure access request I submitted three weeks ago. "
                "I have sent two reminders without any response. This is now blocking our entire sprint. "
                "If this is not resolved by EOD today, I will need to loop in the VP of Engineering.\n\nRegards,\nAlex",
                1,
            ),
            (
                "Hello,\n\nCould you please share the updated project timeline when you get a chance? "
                "We want to plan our resource allocation accordingly.\n\nThank you,\nPriya",
                0,
            ),
            (
                "Team,\n\nThis is unacceptable. We were promised delivery by Q1 and it's now mid-Q2 with no progress. "
                "I am copying the Director of Operations on this email. We need a call today.\n\nJohn",
                1,
            ),
            (
                "Hi Sarah,\n\nJust confirming our meeting for Thursday at 2 PM. Please let me know if the time still works.\n\nBest,\nMike",
                0,
            ),
            (
                "Dear Support,\n\nI have raised this critical production bug three times in the past week "
                "via tickets #4521, #4598, and #4612. Each time I was told it is 'under investigation'. "
                "Our SLA is being violated and customers are complaining. I am now formally escalating this "
                "to your Head of Engineering and will document this interaction for our contract review.\n\nRegards,\nDavid Kim",
                1,
            ),
            (
                "Hi,\n\nPlease find attached the quarterly compliance report as requested. "
                "Let me know if you need any clarifications.\n\nBest regards,\nLinda",
                0,
            ),
            (
                "Hello,\n\nWe've been waiting for the security audit results for over a month. "
                "Our board meeting is in 48 hours and we need these results presented. "
                "I am reaching out directly to your CTO as the normal channels have not worked.\n\nRachel",
                1,
            ),
            (
                "Hi everyone,\n\nQuick update: the deployment was successful. All services are running normally. "
                "I will send a detailed post-mortem by end of week.\n\nThanks,\nTom",
                0,
            ),
        ]

        conn.executemany(
            "INSERT INTO conversations (conversation_data, is_escalation) VALUES (?, ?)",
            samples,
        )
        conn.commit()
        print(f"[DB] Seeded {len(samples)} sample conversations.")


def fetch_unpredicted(
    start_id: int | None = None,
    end_id: int | None = None,
) -> list[sqlite3.Row]:
    query = "SELECT id, conversation_data, is_escalation FROM conversations WHERE prediction IS NULL"
    params: list[int] = []
    if start_id is not None:
        query += " AND id >= ?"
        params.append(start_id)
    if end_id is not None:
        query += " AND id <= ?"
        params.append(end_id)
    query += " ORDER BY id"
    with get_connection() as conn:
        rows = conn.execute(query, params).fetchall()
    return rows


def save_prediction(row_id: int, prediction: str):
    with get_connection() as conn:
        conn.execute(
            "UPDATE conversations SET prediction = ? WHERE id = ?",
            (prediction, row_id),
        )
        conn.commit()


# ---------------------------------------------------------------------------
# LLM
# ---------------------------------------------------------------------------

def init_gemini():
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise EnvironmentError(
            "GEMINI_API_KEY environment variable is not set.\n"
            "Export it before running:  export GEMINI_API_KEY=your_key_here"
        )
    genai.configure(api_key=api_key)
    return genai.GenerativeModel(
        model_name=MODEL_NAME,
        system_instruction=SYSTEM_PROMPT,
    )


def call_gemini(model, conversation: str) -> str:
    prompt = f"Analyze the following workplace communication for escalation intent:\n\n---\n{conversation}\n---"
    response = model.generate_content(prompt)
    return response.text.strip()


# ---------------------------------------------------------------------------
# Evaluation helpers
# ---------------------------------------------------------------------------

def parse_prediction(raw: str) -> str | None:
    """Extract YES/NO from the structured LLM response."""
    match = re.search(r"PREDICTION:\s*(YES|NO)", raw, re.IGNORECASE)
    return match.group(1).upper() if match else None


def print_evaluation_summary():
    """Compare ground truth vs LLM predictions and print metrics."""
    with get_connection() as conn:
        rows = conn.execute(
            "SELECT is_escalation, prediction FROM conversations WHERE prediction IS NOT NULL"
        ).fetchall()

    if not rows:
        return

    tp = fp = tn = fn = 0
    for row in rows:
        ground_truth = bool(row["is_escalation"])
        predicted_yes = parse_prediction(row["prediction"] or "") == "YES"

        if ground_truth and predicted_yes:
            tp += 1
        elif not ground_truth and predicted_yes:
            fp += 1
        elif not ground_truth and not predicted_yes:
            tn += 1
        else:
            fn += 1

    total = tp + fp + tn + fn
    precision = tp / (tp + fp) if (tp + fp) else 0
    recall = tp / (tp + fn) if (tp + fn) else 0
    f1 = (2 * precision * recall / (precision + recall)) if (precision + recall) else 0
    accuracy = (tp + tn) / total if total else 0

    print("\n" + "=" * 50)
    print("  EVALUATION SUMMARY")
    print("=" * 50)
    print(f"  Total evaluated : {total}")
    print(f"  True Positives  : {tp}")
    print(f"  False Positives : {fp}  ← model incorrectly flagged as escalation")
    print(f"  True Negatives  : {tn}")
    print(f"  False Negatives : {fn}  ← model missed actual escalations")
    print(f"  Accuracy        : {accuracy:.0%}")
    print(f"  Precision       : {precision:.0%}")
    print(f"  Recall          : {recall:.0%}")
    print(f"  F1 Score        : {f1:.2f}")
    print("=" * 50)


# ---------------------------------------------------------------------------
# Main pipeline
# ---------------------------------------------------------------------------

def run_pipeline(
    start_id: int | None = None,
    end_id: int | None = None,
):
    setup_db()
    seed_sample_data()

    if start_id is not None or end_id is not None:
        range_desc = f"id {start_id or '?'} → {end_id or '?'}"
        print(f"[Pipeline] Filtering to rows with {range_desc}")

    pending = fetch_unpredicted(start_id=start_id, end_id=end_id)
    if not pending:
        print("[Pipeline] No unpredicted rows found — all done.")
        print_evaluation_summary()
        return

    print(f"[Pipeline] Found {len(pending)} conversation(s) to process.\n")
    model = init_gemini()

    for i, row in enumerate(pending):
        print(f"[{i + 1}/{len(pending)}] Processing row id={row['id']} | ground_truth={'ESCALATION' if row['is_escalation'] else 'NOT escalation'}")
        print(f"  Preview: {row['conversation_data'][:80].strip()}...")

        try:
            raw_response = call_gemini(model, row["conversation_data"])
            save_prediction(row["id"], raw_response)

            predicted = parse_prediction(raw_response)
            correct = (predicted == "YES") == bool(row["is_escalation"])
            verdict = "CORRECT" if correct else "WRONG"

            print(f"  LLM predicted : {predicted or 'PARSE ERROR'} [{verdict}]")
            print(f"  Full response :\n{textwrap.indent(raw_response, '    ')}\n")
        except Exception as e:
            print(f"  ERROR: {e}\n")

        if i < len(pending) - 1:
            print(f"  Waiting {DELAY_BETWEEN_CALLS}s before next call (rate limit)...")
            time.sleep(DELAY_BETWEEN_CALLS)

    print("\n[Pipeline] All conversations processed.")
    print_evaluation_summary()


if __name__ == "__main__":
    # parser = argparse.ArgumentParser(description="Run escalation detection pipeline.")
    # parser.add_argument("--start", type=int, default=None, metavar="ID",
    #                     help="Process rows with id >= ID (inclusive)")
    # parser.add_argument("--end", type=int, default=None, metavar="ID",
    #                     help="Process rows with id <= ID (inclusive)")
    # args = parser.parse_args()
    run_pipeline(start_id=100, end_id=112)
