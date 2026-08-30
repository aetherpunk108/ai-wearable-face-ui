from __future__ import annotations

import json
import os
import urllib.request

API_URL = os.getenv("FACE_API_URL", "http://localhost:8000")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
MODEL = os.getenv("GEMINI_MODEL", "gemini-1.5-flash")
PROMPT = os.getenv("GEMINI_PROMPT", "Reply like a friendly wearable avatar who clearly expresses an emotion.")


def post_json(url: str, payload: dict) -> dict:
    request = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(request, timeout=30) as response:
        return json.loads(response.read().decode("utf-8"))


if not GEMINI_API_KEY:
    raise SystemExit("Set GEMINI_API_KEY before running this demo.")

gemini_endpoint = (
    f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent?key={GEMINI_API_KEY}"
)
payload = {
    "contents": [{"parts": [{"text": PROMPT}]}],
    "generationConfig": {"temperature": 0.8},
}

response = post_json(gemini_endpoint, payload)
text = (
    response.get("candidates", [{}])[0]
    .get("content", {})
    .get("parts", [{}])[0]
    .get("text", "")
)
print("Gemini response:\n", text)

parsed = post_json(f"{API_URL}/llm/parse", {"provider": "gemini", "text": text})
print("Parsed emotion:", parsed["emotion"], parsed["intensity"])
state = post_json(
    f"{API_URL}/emotion",
    {
        "emotion": parsed["emotion"],
        "intensity": parsed["intensity"],
        "source": "gemini-demo",
        "metadata": {"confidence": parsed["confidence"]},
    },
)
print("Updated state:", state)
