from typing import Dict, List

_events: List[Dict] = []
_messages: List[Dict] = []
_escalations: List[Dict] = []
_actions: List[Dict] = []
_decisions: List[Dict] = []


def get_events() -> List[Dict]:
    return _events


def get_messages() -> List[Dict]:
    return _messages


def get_escalations() -> List[Dict]:
    return _escalations


def get_actions() -> List[Dict]:
    return _actions


def get_decisions() -> List[Dict]:
    return _decisions


def set_state(
    events: List[Dict],
    messages: List[Dict],
    escalations: List[Dict],
    actions: List[Dict],
    decisions: List[Dict],
) -> None:
    global _events, _messages, _escalations, _actions, _decisions
    _events = events
    _messages = messages
    _escalations = escalations
    _actions = actions
    _decisions = decisions
