from typing import Dict, List
from google import genai
from google.genai import types as genai_types
from app.config import GEMINI_MODEL, MAX_RETRIES, MIN_WORD_THRESHOLD
from app.core.json_utils import safe_json_parse, enforce_schema, get_empty_schema, is_valid_output
from app.core.text_utils import build_prompt


def call_gemini(prompt: str, api_key: str) -> str:
    print(f"[gemini] Sending request to {GEMINI_MODEL} ({len(prompt)} chars)...")
    try:
        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(
            model=GEMINI_MODEL,
            contents=prompt,
            config=genai_types.GenerateContentConfig(temperature=0.2),
        )
        text = response.text or ""
        print(f"[gemini] Response received ({len(text)} chars)")
        return text
    except Exception as e:
        print(f"[gemini] Request failed: {e}")
        return f"Request failed: {e}"


def call_with_retry(prompt: str, api_key: str) -> Dict:
    for attempt in range(1, MAX_RETRIES + 1):
        print(f"[retry] Attempt {attempt}/{MAX_RETRIES}")
        raw = call_gemini(prompt, api_key)
        parsed = safe_json_parse(raw)
        if is_valid_output(parsed):
            print(f"[retry] Valid output on attempt {attempt}")
            return parsed
        print(f"[retry] Attempt {attempt} produced invalid output, retrying...")
        prompt += "\nReturn strictly valid JSON only."
    print("[retry] All attempts exhausted, returning empty schema")
    return get_empty_schema()


def merge_results(results: List[Dict]) -> Dict:
    merged = get_empty_schema()
    summaries, sentiments = [], []

    for r in results:
        summaries.append(r["summary"])
        merged["key_decisions"].extend(r["key_decisions"])
        merged["action_items"].extend(r["action_items"])
        merged["risks"].extend(r["risks"])
        merged["escalations"].extend(r["escalations"])
        merged["attendees_mentioned"].extend(r["attendees_mentioned"])
        merged["topics"].extend(r["topics"])
        sentiments.append(r["sentiment"])

    merged["summary"] = " ".join(summaries)
    for field in ["key_decisions", "risks", "escalations", "attendees_mentioned", "topics"]:
        merged[field] = list(set(merged[field]))
    if sentiments:
        merged["sentiment"] = max(set(sentiments), key=sentiments.count)
    return merged


def summarize_transcript(transcript: str, api_key: str) -> Dict:
    word_count = len(transcript.split())
    print(f"[transcript] Input: {len(transcript)} chars, ~{word_count} words")

    if word_count < MIN_WORD_THRESHOLD:
        print(f"[transcript] Too short (threshold: {MIN_WORD_THRESHOLD} words), skipping")
        return get_empty_schema()

    print(f"[transcript] Sending full transcript in a single call...")
    final = enforce_schema(call_with_retry(build_prompt(transcript), api_key))
    print(f"[transcript] Done — sentiment: {final['sentiment']}, actions: {len(final['action_items'])}, decisions: {len(final['key_decisions'])}, risks: {len(final['risks'])}")
    return final
