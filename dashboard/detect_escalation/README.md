# Escalation Detector

Tests Gemini 2.5 Flash's ability to identify escalation intent in professional workplace communications.

## Setup

```bash
cd detect_escalation
pip install -r requirements.txt
export GEMINI_API_KEY=your_key_here
python escalation_detector.py
```

## DB schema (`test_conv.db`)

| Column             | Type    | Description                              |
|--------------------|---------|------------------------------------------|
| `id`               | INTEGER | Auto-increment primary key               |
| `conversation_data`| TEXT    | The email / message body                 |
| `is_escalation`    | INTEGER | Ground truth label (1=yes, 0=no)         |
| `prediction`       | TEXT    | Raw structured response from Gemini LLM  |

## How it works

1. Creates `test_conv.db` and the `conversations` table on first run.
2. Seeds 8 labeled sample conversations (skips if data already exists).
3. Iterates over all rows where `prediction IS NULL`, calls Gemini with a 20-second delay between calls (free tier = 5 RPM).
4. Stores the structured LLM response back in the `prediction` column.
5. Prints a TP/FP/TN/FN evaluation summary after processing.

## Re-running

The script is idempotent — it only processes rows where `prediction IS NULL`.  
To re-evaluate everything, reset predictions:

```sql
UPDATE conversations SET prediction = NULL;
```
