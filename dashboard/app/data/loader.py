import json
import os
from typing import Dict, Optional
from app.config import BASE_DIR


def load_json(filename: str) -> Optional[Dict]:
    path = os.path.join(BASE_DIR, filename)
    try:
        with open(path, 'r', encoding='utf-8') as f:
            return json.load(f)
    except (FileNotFoundError, json.JSONDecodeError, UnicodeDecodeError):
        return None
