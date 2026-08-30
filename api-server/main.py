from __future__ import annotations

import asyncio
from datetime import datetime, timezone
from typing import Literal

from fastapi import FastAPI, WebSocket
from pydantic import BaseModel, Field
from starlette.websockets import WebSocketDisconnect

from emotion_parser import EmotionParser
from llm_bridge import bridge_for_provider
from websocket_sync import WebSocketSyncManager

app = FastAPI(title="AI Wearable Face UI API", version="1.0.0")
parser = EmotionParser()
ws_manager = WebSocketSyncManager()
state_lock = asyncio.Lock()

STATE = {
    "emotion": "neutral",
    "intensity": 1.0,
    "source": "boot",
    "updated_at": datetime.now(timezone.utc).isoformat(),
}


class EmotionUpdate(BaseModel):
    emotion: str = Field(pattern=r"^[a-z_]+$", default="neutral")
    intensity: float = Field(default=1.0, ge=0.0, le=1.0)
    source: str = Field(default="api")
    metadata: dict[str, str | float | int | bool] = Field(default_factory=dict)


class ParseRequest(BaseModel):
    text: str
    provider: Literal["openai", "chatgpt", "gemini", "claude", "anthropic", "plain"] = "plain"


async def update_state(*, emotion: str, intensity: float, source: str, metadata: dict | None = None) -> dict:
    async with state_lock:
        STATE.update(
            emotion=emotion,
            intensity=intensity,
            source=source,
            updated_at=datetime.now(timezone.utc).isoformat(),
            metadata=metadata or {},
        )
        snapshot = dict(STATE)
    await ws_manager.broadcast({"type": "emotion_update", **snapshot})
    return snapshot


async def get_state_snapshot() -> dict:
    async with state_lock:
        return dict(STATE)


@app.get("/status")
async def status() -> dict:
    snapshot = await get_state_snapshot()
    return {
        **snapshot,
        "supported_emotions": parser.supported_emotions(),
        "connections": ws_manager.connection_count,
    }


@app.post("/emotion")
async def set_emotion(payload: EmotionUpdate) -> dict:
    snapshot = await update_state(
        emotion=payload.emotion,
        intensity=payload.intensity,
        source=payload.source,
        metadata=payload.metadata,
    )
    return {"ok": True, **snapshot}


@app.post("/llm/parse")
async def parse_llm_response(payload: ParseRequest) -> dict:
    bridge = bridge_for_provider(payload.provider)
    result = bridge.parse_response(payload.text)
    snapshot = await update_state(
        emotion=result.emotion,
        intensity=result.intensity,
        source=payload.provider,
        metadata={"confidence": result.confidence, "matched_terms": result.matched_terms},
    )
    return {
        "emotion": result.emotion,
        "intensity": result.intensity,
        "confidence": result.confidence,
        "matched_terms": result.matched_terms,
        "state": snapshot,
    }


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket) -> None:
    await ws_manager.connect(websocket)
    await ws_manager.push_state(websocket, {"type": "snapshot", **(await get_state_snapshot())})
    try:
        while True:
            message = await websocket.receive_json()
            event_type = message.get("type", "emotion_update")
            if event_type == "emotion_update":
                payload = EmotionUpdate(**{key: value for key, value in message.items() if key != "type"})
                await set_emotion(payload)
            elif event_type == "ping":
                await websocket.send_json({"type": "pong", "timestamp": datetime.now(timezone.utc).isoformat()})
            else:
                await websocket.send_json({"type": "error", "message": f"Unknown event: {event_type}"})
    except WebSocketDisconnect:
        await ws_manager.disconnect(websocket)


@app.get("/")
async def root() -> dict:
    return {"service": app.title, "version": app.version, "status_endpoint": "/status", "ws_endpoint": "/ws"}
