"""
emotion_extractor.py  –  unified emotion detection from LLM text responses.
"""

from __future__ import annotations

import re
from typing import Any, Dict, List

# ── Keyword map ───────────────────────────────────────────────────────────

EMOTIONS_MAP: Dict[str, List[str]] = {
    "happy":       ["happy", "joy", "delighted", "glad", "cheerful",
                    "wonderful", "great", "fantastic", "pleased"],
    "sad":         ["sad", "depressed", "unhappy", "down", "melancholy",
                    "sorrowful", "miserable", "grief", "cry", "tears"],
    "angry":       ["angry", "furious", "enraged", "frustrated", "annoyed",
                    "irritated", "livid", "mad", "outraged", "rage"],
    "surprised":   ["surprised", "shocked", "amazed", "astonished", "wow",
                    "unexpected", "unbelievable", "whoa", "startled"],
    "love":        ["love", "adore", "cherish", "heart", "passionate",
                    "affectionate", "romantic", "devotion", "fond"],
    "confused":    ["confused", "puzzled", "uncertain", "not sure", "unclear",
                    "bewildered", "lost", "perplexed", "baffled"],
    "sleepy":      ["sleepy", "tired", "exhausted", "yawning", "weary",
                    "drowsy", "sleep", "fatigue", "rest"],
    "excited":     ["excited", "pumped", "energized", "enthusiastic", "stoked",
                    "amazing", "incredible", "awesome", "electrified"],
    "scared":      ["scared", "afraid", "terrified", "fear", "nervous",
                    "horrified", "panic", "dread", "frightened"],
    "playful":     ["playful", "silly", "fun", "joking", "tease",
                    "mischievous", "prankster", "humor"],
    "proud":       ["proud", "accomplished", "achievement", "success",
                    "confident", "excellent", "triumph", "mastery"],
    "embarrassed": ["embarrassed", "awkward", "blush", "sorry", "oops",
                    "mistake", "clumsy", "shame"],
    "thinking":    ["thinking", "pondering", "considering", "perhaps", "maybe",
                    "wonder", "hmm", "reflect", "contemplating"],
    "bored":       ["bored", "boring", "dull", "tedious", "monotonous",
                    "whatever", "uninterested", "indifferent"],
    "wink":        ["wink", "winking", "flirt", "teasing", "nudge"],
}


def extract_emotion(llm_response: str) -> Dict[str, Any]:
    """
    Analyse *llm_response* text and return the dominant emotion.

    Returns:
        {
            "emotion":    str,   # e.g. "happy"
            "intensity":  int,   # 0-100
            "confidence": float, # 0.0-1.0
        }
    """
    text  = llm_response.lower()
    scores: Dict[str, int] = {}

    for emotion, keywords in EMOTIONS_MAP.items():
        score = 0
        for kw in keywords:
            # whole-word or phrase match
            pattern = r"\b" + re.escape(kw) + r"\b"
            matches = re.findall(pattern, text)
            score  += len(matches)
        if score:
            scores[emotion] = score

    if not scores:
        return {"emotion": "neutral", "intensity": 50, "confidence": 0.0}

    best       = max(scores, key=scores.__getitem__)
    best_score = scores[best]
    total      = sum(scores.values())
    confidence = round(min(best_score / max(total, 1), 1.0), 3)
    intensity  = min(30 + best_score * 14, 100)

    return {
        "emotion":    best,
        "intensity":  intensity,
        "confidence": confidence,
    }
