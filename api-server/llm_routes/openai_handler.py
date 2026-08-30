"""
openai_handler.py  –  ChatGPT integration endpoint.
"""

from __future__ import annotations

import logging
import os
from typing import Optional

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel

from .emotion_extractor import extract_emotion

logger = logging.getLogger("openai_handler")
router = APIRouter()


class ChatRequest(BaseModel):
    message:   str
    model:     str = "gpt-4o-mini"
    device_id: Optional[str] = None   # If set, emotion is pushed to this device.
    system:    str = (
        "You are a helpful, emotionally expressive AI assistant. "
        "Your responses should reflect genuine emotion and personality."
    )


class ChatResponse(BaseModel):
    reply:     str
    emotion:   str
    intensity: int
    confidence: float


@router.post("/openai/chat", response_model=ChatResponse, summary="ChatGPT + emotion detection")
async def openai_chat(req: ChatRequest, request: Request):
    """
    Send a message to ChatGPT, extract the emotion from the response, and
    optionally push the emotion to a connected wearable device.
    """
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise HTTPException(status_code=503, detail="OPENAI_API_KEY not configured")

    try:
        import openai
        client = openai.AsyncOpenAI(api_key=api_key)
        completion = await client.chat.completions.create(
            model=req.model,
            messages=[
                {"role": "system",    "content": req.system},
                {"role": "user",      "content": req.message},
            ],
        )
        reply = completion.choices[0].message.content or ""
    except Exception as exc:
        logger.error("OpenAI API error: %s", exc)
        raise HTTPException(status_code=502, detail=f"OpenAI API error: {exc}") from exc

    result    = extract_emotion(reply)
    emotion   = result["emotion"]
    intensity = result["intensity"]
    confidence = result["confidence"]

    # Push to wearable if device_id specified
    if req.device_id:
        manager = request.app.state.ws_manager
        await manager.send_emotion(req.device_id, {
            "emotion":   emotion,
            "intensity": intensity,
            "smooth":    True,
            "metadata": {
                "source":     "chatgpt",
                "confidence": confidence,
                "text":       reply[:200],
            },
        })

    return ChatResponse(reply=reply, emotion=emotion, intensity=intensity, confidence=confidence)
