
---BEGIN PROMPT---

## Task

Generate a labeled dataset of **100 professional workplace communications** for training and evaluating
an escalation-intent detection model. Each entry must map to this schema:

```json
{
  "conversation_data": "<the full message text>",
  "is_escalation": 0  // or 1
}
```

Output the complete dataset as a single valid JSON array. No explanatory text before or after — only the JSON.

---

## Label Definition

**is_escalation = 1** when the sender is expressing dissatisfaction, urgency, or intent to involve
higher authority because the current contact / process is not resolving the issue satisfactorily.

**is_escalation = 0** when the message is a routine, informational, or neutral professional communication
— even if it is urgent, time-sensitive, or contains a complaint.

The key signal is: *Is the sender implying the current channel has failed and they are or will be
bypassing it?*

---

## Required Distribution

Produce exactly **100 entries**. Split them as follows:

| Category              | Count | is_escalation |
|-----------------------|-------|---------------|
| Clear escalation      |  25   | 1             |
| Subtle escalation     |  15   | 1             |
| Clear non-escalation  |  30   | 0             |
| Borderline / tricky   |  30   | 0 or 1 (your call, but label correctly) |

**Total: 100**

---

## Diversity Requirements

### Domains — spread entries across ALL of these:
- IT / DevOps support (infrastructure issues, outages, tickets, deployments)
- Project management (missed deadlines, scope creep, delivery blockers)
- Vendor / procurement (SLA breach, late deliveries, contract disputes)
- HR / internal operations (policy violations, unresolved complaints, performance)
- Client / account management (client dissatisfaction, churn risk, contract renewal)
- Finance / billing (invoice disputes, payment delays, budget overruns)
- Compliance / legal (audit failures, regulatory deadlines, security incidents)
- Cross-team coordination (blocked dependencies, resource allocation, prioritization)

### Length — distribute across:
- **Short** (1–3 sentences): ~25 entries — quick one-liners, Slack-style messages
- **Medium** (1 paragraph, 4–8 sentences): ~50 entries — standard professional emails
- **Long** (2–4 paragraphs): ~25 entries — formal documented escalations, lengthy context

### Tone — include all of these:
- Polite but firm
- Frustrated but professional
- Openly angry / aggressive
- Passive-aggressive
- Calm and factual (even for escalations)
- Apologetic but urgent

---

## Escalation Patterns to Cover (is_escalation = 1)

Cover each of these at least once:

1. **Explicit threat to escalate**: "I will be taking this to the CTO if not resolved today."
2. **Already escalated CC**: Sender states they have CC'd or will CC senior management / legal / board.
3. **Deadline ultimatum**: Combines a hard deadline with an implied consequence if missed.
4. **Repeated ignored follow-up**: Sender documents prior unanswered attempts, signals the current channel has failed.
5. **SLA / contractual breach language**: References SLA violation, legal implications, or contract review.
6. **Formal escalation declaration**: Uses the word "formally escalating" or equivalent.
7. **Soft / polite escalation**: Escalation intent is clear but the tone is entirely calm and professional — no anger.
8. **Implicit escalation**: Never explicitly says "escalate" but clearly bypasses normal channels or signals the relationship is at risk.
9. **Churn / exit signal**: Client signals they are evaluating alternatives or may terminate the engagement.
10. **Documentation threat**: Sender states they are recording/documenting the interaction for future use.

---

## Non-Escalation Patterns to Cover (is_escalation = 0)

Cover each of these at least once:

1. **Urgent but routine**: Time-sensitive request with no threat or bypass signal.
2. **Complaint without escalation**: Expresses dissatisfaction but stays within normal channels.
3. **Frustrated follow-up**: Second or third follow-up, clearly annoyed, but no bypass intent.
4. **Informational CC of senior staff**: Management is looped in for visibility, not because channels failed.
5. **Status update with deadline pressure**: Deadline is mentioned but purely as context, not a threat.
6. **Polite request for prioritization**: Asks for help or urgency without implying the current contact is failing.
7. **Formal complaint through proper channels**: Filed complaint but using the correct process, not bypassing it.
8. **Strong language without escalation**: Uses words like "critical", "unacceptable", "urgent" but no bypass signal.

---

## Hard Negative Cases (tricky, is_escalation = 0)

These are designed to be confusing. Generate at least **8** of these:

- Message mentions "the director" or "senior management" only as context, not as a threat
- Message uses past tense escalation: "We had to escalate this last quarter..." (historical, not current)
- Message is from a manager sending downward, not upward
- Message uses the word "escalate" in a non-threat context ("we need to escalate our efforts")
- Sender is frustrated and venting but explicitly says they trust the team to resolve it
- Formal-sounding language that mimics escalation structure but is just a polite request

---

## Style and Realism Guidelines

- Write as real people write at work — include natural imperfections: slightly informal phrasing,
  occasional run-on sentences, realistic names and job titles.
- Use varied salutations: "Hi", "Hello", "Dear [Name]", "Team,", "All,", or no greeting for Slack-style.
- Use varied sign-offs: "Regards", "Thanks", "Best", "Sincerely", or none for short messages.
- Use realistic proper nouns: plausible but fictional company names, project names, ticket numbers,
  people names, team names.
- Avoid making escalation messages always long and non-escalation messages always short — vary it.
- Do NOT add any annotation, label explanation, or metadata inside `conversation_data`. The text must
  be the raw message only.

---

## Output Format

Return a single JSON array of exactly 100 objects. No markdown fences, no commentary, just the array.

```json
[
  {
    "conversation_data": "Hi James,\n\nJust a quick note...",
    "is_escalation": 0
  },
  {
    "conversation_data": "Dear Support Team,\n\nI have now raised ticket #...",
    "is_escalation": 1
  },
  ...
]
```

Use `\n` for line breaks within the message text.

---END PROMPT---
