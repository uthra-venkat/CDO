"""
Imports a generated dataset from dataset.json into test_conv.db.

Usage:
    python import_dataset.py               # imports dataset.json
    python import_dataset.py my_file.json  # imports a named file
"""

import json
import sqlite3
import sys

DB_PATH = "test_conv.db"
SOURCE_FILE = sys.argv[1] if len(sys.argv) > 1 else "dataset.json"


def validate(data: list) -> None:
    required = {"conversation_data", "is_escalation"}
    for i, row in enumerate(data):
        missing = required - row.keys()
        if missing:
            raise ValueError(f"Row {i} is missing fields: {missing}")
        if row["is_escalation"] not in (0, 1):
            raise ValueError(f"Row {i} has invalid is_escalation value: {row['is_escalation']} (must be 0 or 1)")
        if not isinstance(row["conversation_data"], str) or not row["conversation_data"].strip():
            raise ValueError(f"Row {i} has empty conversation_data")


def print_distribution(data: list) -> None:
    escalations = sum(1 for r in data if r["is_escalation"] == 1)
    non_escalations = len(data) - escalations
    print(f"  Escalation     (1): {escalations:>4}  ({escalations / len(data):.0%})")
    print(f"  Non-escalation (0): {non_escalations:>4}  ({non_escalations / len(data):.0%})")


def main():
    print(f"[Import] Reading {SOURCE_FILE}...")
    with open(SOURCE_FILE) as f:
        data = json.load(f)

    if not isinstance(data, list):
        raise TypeError("JSON root must be an array of objects.")

    print(f"[Import] Validating {len(data)} rows...")
    validate(data)

    print("[Import] Label distribution:")
    print_distribution(data)

    conn = sqlite3.connect(DB_PATH)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS conversations (
            id                INTEGER PRIMARY KEY AUTOINCREMENT,
            conversation_data TEXT    NOT NULL,
            is_escalation     INTEGER NOT NULL DEFAULT 0,
            prediction        TEXT
        )
    """)

    existing = conn.execute("SELECT COUNT(*) FROM conversations").fetchone()[0]
    if existing > 0:
        answer = input(f"\n[Import] Table already has {existing} rows. Append anyway? [y/N] ").strip().lower()
        if answer != "y":
            print("[Import] Aborted.")
            conn.close()
            return

    conn.executemany(
        "INSERT INTO conversations (conversation_data, is_escalation) VALUES (?, ?)",
        [(row["conversation_data"], row["is_escalation"]) for row in data],
    )
    conn.commit()
    print(f"[Import] Done. Inserted {len(data)} rows into {DB_PATH}")
    conn.close()


if __name__ == "__main__":
    main()
