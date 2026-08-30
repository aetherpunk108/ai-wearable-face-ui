"""
gemini_handler.py  –  Google Gemini integration endpoint.
"""

from __future__ import annotations

import logging
import os
from typing import Optional

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel

from .emotion_extractor import extract_emotion

logger = logging.getLogger("gemini_handler")
router = APIRouter()


class GeminiRequest(BaseModel):
    message:   str
    model:     str = "gemini-1.5-flash"
    device_id: Optional[str] = None


class GeminiResponse(BaseModel):
    reply:      str
    emotion:    str
    intensity:  int
    confidence: float


@router.post("/gemini/chat", response_model=GeminiResponse, summary="Google Gemini + emotion detection")
async def gemini_chat(req: GeminiRequest, request: Request):
    """
    Send a message to Google Gemini, extract the emotion from the response,
    and optionally push the emotion to a connected wearable device.
    """
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise HTTPException(status_code=503, detail="GEMINI_API_KEY not configured")

    try:
        import google.generativeai as genai
        genai.configure(api_key=api_key)
        model  = genai.GenerativeModel(req.model)
        chat   = model.start_chat(history=[])
        result = chat.send_message(req.message)
        reply  = result.text or ""
    except Exception as exc:
        logger.error("Gemini API error: %s", exc)
        raise HTTPException(status_code=502, detail=f"Gemini API error: {exc}") from exc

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
                "source":     "gemini",
                "confidence": confidence,
                "text":       reply[:200],
            },
        })

    return GeminiResponse(reply=reply, emotion=emotion, intensity=intensity, confidence=confidence)
