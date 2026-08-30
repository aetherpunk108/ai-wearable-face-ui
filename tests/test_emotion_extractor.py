"""
tests/test_emotion_extractor.py  –  Unit tests for the emotion extraction logic.

Run with:
    cd api-server
    pip install pytest
    pytest ../tests/test_emotion_extractor.py -v
"""

import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'api-server'))

from llm_routes.emotion_extractor import extract_emotion


class TestExtractEmotion:
    """Tests for extract_emotion()."""

    def test_neutral_on_empty_text(self):
        result = extract_emotion("")
        assert result["emotion"] == "neutral"
        assert result["confidence"] == 0.0
        assert result["intensity"] == 50

    def test_happy_keywords(self):
        result = extract_emotion("I'm so happy and delighted to help you today!")
        assert result["emotion"] == "happy"
        assert result["confidence"] > 0
        assert 0 <= result["intensity"] <= 100

    def test_sad_keywords(self):
        result = extract_emotion("I feel very sad and melancholy right now.")
        assert result["emotion"] == "sad"

    def test_angry_keywords(self):
        result = extract_emotion("That makes me so angry and furious!")
        assert result["emotion"] == "angry"

    def test_surprised_keywords(self):
        result = extract_emotion("Wow! I'm completely shocked and amazed.")
        assert result["emotion"] == "surprised"

    def test_love_keywords(self):
        result = extract_emotion("I love and adore this project with all my heart.")
        assert result["emotion"] == "love"

    def test_confused_keywords(self):
        result = extract_emotion("I'm confused and puzzled about this unclear situation.")
        assert result["emotion"] == "confused"

    def test_sleepy_keywords(self):
        result = extract_emotion("I'm so tired and sleepy, completely exhausted.")
        assert result["emotion"] == "sleepy"

    def test_excited_keywords(self):
        result = extract_emotion("I'm thrilled and excited and enthusiastic about this!")
        assert result["emotion"] == "excited"

    def test_intensity_range(self):
        result = extract_emotion("happy joy glad cheerful wonderful great fantastic delighted pleased excited")
        assert 0 <= result["intensity"] <= 100

    def test_confidence_range(self):
        result = extract_emotion("happy joy")
        assert 0.0 <= result["confidence"] <= 1.0

    def test_no_match_returns_neutral(self):
        result = extract_emotion("The quick brown fox jumps over the lazy dog.")
        assert result["emotion"] == "neutral"

    def test_case_insensitive(self):
        result = extract_emotion("HAPPY HAPPY HAPPY")
        assert result["emotion"] == "happy"

    def test_thinking_keywords(self):
        result = extract_emotion("I'm thinking and pondering this problem, hmm.")
        assert result["emotion"] == "thinking"

    def test_scared_keywords(self):
        result = extract_emotion("I'm terrified and afraid, filled with fear.")
        assert result["emotion"] == "scared"

    def test_embarrassed_keywords(self):
        result = extract_emotion("I'm so embarrassed, what an awkward mistake, oops!")
        assert result["emotion"] == "embarrassed"

    def test_proud_keywords(self):
        result = extract_emotion("I'm proud of this accomplishment and success.")
        assert result["emotion"] == "proud"
