from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Iterable


@dataclass(slots=True)
class EmotionResult:
    emotion: str
    intensity: float
    confidence: float
    matched_terms: list[str]


EMOTION_KEYWORDS: dict[str, tuple[str, ...]] = {
    "happy": ("happy", "joy", "delighted", "cheerful", "smiling", "optimistic"),
    "sad": ("sad", "down", "melancholy", "upset", "heartbroken", "gloomy"),
    "angry": ("angry", "furious", "annoyed", "frustrated", "mad", "irritated"),
    "surprised": ("surprised", "astonished", "shocked", "wow", "unexpected", "amazed"),
    "excited": ("excited", "thrilled", "pumped", "energized", "hyped", "eager"),
    "sleepy": ("sleepy", "tired", "drowsy", "yawning", "exhausted", "restful"),
    "confused": ("confused", "unsure", "puzzled", "uncertain", "perplexed", "lost"),
    "love": ("love", "adorable", "affection", "romantic", "fond", "heartwarming"),
    "wink": ("wink", "playful", "teasing", "flirty", "cheeky"),
    "neutral": ("neutral", "calm", "steady", "balanced", "plain"),
    "thinking": ("thinking", "pondering", "considering", "reflective", "analyzing"),
}

INTENSITY_HINTS: dict[str, float] = {
    "slightly": 0.35,
    "a bit": 0.35,
    "somewhat": 0.45,
    "clearly": 0.7,
    "very": 0.85,
    "extremely": 1.0,
    "deeply": 0.95,
    "barely": 0.2,
}


class EmotionParser:
    """Keyword-driven parser for LLM or plain-text emotion extraction."""

    def parse(self, text: str) -> EmotionResult:
        normalized = re.sub(r"\s+", " ", text.strip().lower())
        if not normalized:
            return EmotionResult("neutral", 0.25, 0.0, [])

        scores: dict[str, float] = {emotion: 0.0 for emotion in EMOTION_KEYWORDS}
        matched_terms: dict[str, list[str]] = {emotion: [] for emotion in EMOTION_KEYWORDS}

        for emotion, keywords in EMOTION_KEYWORDS.items():
            for keyword in keywords:
                if keyword in normalized:
                    scores[emotion] += 1.0
                    matched_terms[emotion].append(keyword)

        if all(score == 0.0 for score in scores.values()):
            heuristic = self._fallback(normalized)
            return heuristic

        intensity = self._infer_intensity(normalized, matched_terms.values())
        emotion = max(scores, key=scores.get)
        confidence = min(1.0, 0.3 + scores[emotion] * 0.2 + intensity * 0.2)
        return EmotionResult(emotion, intensity, confidence, matched_terms[emotion])

    def supported_emotions(self) -> list[str]:
        return list(EMOTION_KEYWORDS.keys())

    def _infer_intensity(self, text: str, matched: Iterable[list[str]]) -> float:
        intensity = 0.55
        for phrase, score in INTENSITY_HINTS.items():
            if phrase in text:
                intensity = max(intensity, score)
        match_total = sum(len(items) for items in matched)
        intensity += min(0.3, match_total * 0.05)
        return min(1.0, max(0.0, intensity))

    def _fallback(self, text: str) -> EmotionResult:
        if "?" in text:
            return EmotionResult("thinking", 0.55, 0.35, ["?"])
        if any(token in text for token in ("!", "let's go", "amazing")):
            return EmotionResult("excited", 0.7, 0.32, ["!"])
        return EmotionResult("neutral", 0.4, 0.2, [])
