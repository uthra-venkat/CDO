import os
from typing import List

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")

CHUNK_SIZE: int = 8000
CHUNK_OVERLAP: int = 500
MIN_WORD_THRESHOLD: int = 50
MAX_RETRIES: int = 2

ESCALATION_KEYWORDS: List[str] = [
    'risk', 'delay', 'critical', 'issue', 'problem', 'urgent', 'blocked',
    'failed', 'error', 'concern', 'challenge', 'impact', 'loss', 'budget',
    'overdue', 'slip', 'miss', 'fail', 'escalate', 'backlog', 'stuck',
    'difficult', 'hard', 'complex', 'escalation', 'complicated', 'alert', 'warning', 'worry',
]
ACTION_KEYWORDS: List[str] = ['will', 'should', 'need to', 'must', 'have to', 'owner', 'assigned', 'responsible']
DECISION_KEYWORDS: List[str] = ['decided', 'decide', 'agreed', 'approved', 'will proceed', 'going forward', 'commit']

# Points to the project root (one level above this app/ package)
BASE_DIR: str = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
