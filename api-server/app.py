"""
AI Wearable Face UI – API Server
================================
FastAPI application providing:
  - LLM emotion detection endpoints (/api/llm/*)
  - Device registry management (/api/devices/*)
  - Real-time WebSocket emotion push (/ws/device/{device_id})

Run:
    uvicorn app:app --host 0.0.0.0 --port 8080 --reload
"""

from __future__ import annotations

import json
import logging
import os
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from device_routes import router as device_router
from llm_routes.openai_handler import router as openai_router
from llm_routes.gemini_handler import router as gemini_router
from llm_routes.claude_handler import router as claude_router
from websocket_sync import ConnectionManager

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("app")

# ── Shared WebSocket manager (injected into routers via app.state) ────────

manager = ConnectionManager()


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("AI Wearable Face UI server starting…")
    yield
    logger.info("Server shutting down")


app = FastAPI(
    title="AI Wearable Face UI API",
    version="1.0.0",
    description="Emotion routing API for AI wearable face animations",
    lifespan=lifespan,
)

app.state.ws_manager = manager

# ── CORS (allow all origins in development) ───────────────────────────────

_cors_origins = os.getenv("CORS_ORIGINS", "*").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Mount routers ─────────────────────────────────────────────────────────

app.include_router(device_router, prefix="/api/devices",  tags=["devices"])
app.include_router(openai_router, prefix="/api/llm",      tags=["llm"])
app.include_router(gemini_router, prefix="/api/llm",      tags=["llm"])
app.include_router(claude_router, prefix="/api/llm",      tags=["llm"])

# Serve web dashboard from ../web-dashboard/dist if built
_dashboard_path = Path(__file__).parent.parent / "web-dashboard" / "dist"
if _dashboard_path.exists():
    app.mount("/dashboard", StaticFiles(directory=str(_dashboard_path), html=True))

# ── WebSocket endpoint ────────────────────────────────────────────────────


@app.websocket("/ws/device/{device_id}")
async def websocket_device(websocket: WebSocket, device_id: str):
    """
    Persistent WebSocket connection for an ESP32 or web-face client.

    The client registers by connecting; the server pushes emotion JSON:
        {"emotion": "happy", "smooth": true, "intensity": 75, "duration": 2000}
    """
    await manager.connect(device_id, websocket)
    logger.info("Device connected: %s", device_id)
    try:
        while True:
            # Accept incoming ACK / status messages from the device
            data = await websocket.receive_text()
            logger.debug("Device %s sent: %s", device_id, data[:200])
    except WebSocketDisconnect:
        manager.disconnect(device_id, websocket)
        logger.info("Device disconnected: %s", device_id)


# ── Health check ──────────────────────────────────────────────────────────


@app.get("/health", tags=["meta"])
async def health():
    return {
        "status":  "ok",
        "devices": manager.device_count(),
    }
