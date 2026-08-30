"""
claude_handler.py  –  Anthropic Claude integration endpoint.
"""

from __future__ import annotations

import logging
import os
from typing import Optional

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel

from .emotion_extractor import extract_emotion

logger = logging.getLogger("claude_handler")
router = APIRouter()


class ClaudeRequest(BaseModel):
    message:    str
    model:      str = "claude-3-haiku-20240307"
    device_id:  Optional[str] = None
    max_tokens: int = 512


class ClaudeResponse(BaseModel):
    reply:      str
    emotion:    str
    intensity:  int
    confidence: float


@router.post("/claude/chat", response_model=ClaudeResponse, summary="Anthropic Claude + emotion detection")
async def claude_chat(req: ClaudeRequest, request: Request):
    """
    Send a message to Anthropic Claude, extract the emotion from the response,
    and optionally push the emotion to a connected wearable device.
    """
    api_key = os.getenv("ANTHROPIC_API_KEY")
    if not api_key:
        raise HTTPException(status_code=503, detail="ANTHROPIC_API_KEY not configured")

    try:
        import anthropic
        client = anthropic.AsyncAnthropic(api_key=api_key)
        message = await client.messages.create(
            model=req.model,
            max_tokens=req.max_tokens,
            system=(
                "You are a helpful, emotionally expressive AI assistant. "
                "Your responses should reflect genuine emotion and personality."
            ),
            messages=[{"role": "user", "content": req.message}],
        )
        reply = message.content[0].text if message.content else ""
    except Exception as exc:
        logger.error("Claude API error: %s", exc)
        raise HTTPException(status_code=502, detail=f"Claude API error: {exc}") from exc

    extracted  = extract_emotion(reply)
    emotion    = extracted["emotion"]
    intensity  = extracted["intensity"]
    confidence = extracted["confidence"]

    if req.device_id:
        manager = request.app.state.ws_manager
        await manager.send_emotion(req.device_id, {
            "emotion":   emotion,
            "intensity": intensity,
            "smooth":    True,
            "metadata": {
                "source":     "claude",
                "confidence": confidence,
                "text":       reply[:200],
            },
        })

    return ClaudeResponse(reply=reply, emotion=emotion, intensity=intensity, confidence=confidence)
