"""
device_routes.py  –  REST endpoints for device registry management.
"""

from __future__ import annotations

import json
import logging
from pathlib import Path
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel

logger = logging.getLogger("device_routes")
router = APIRouter()

REGISTRY_PATH = Path(__file__).parent / "device_registry.json"


# ── Helpers ───────────────────────────────────────────────────────────────

def _load_registry() -> Dict[str, Any]:
    if REGISTRY_PATH.exists():
        with open(REGISTRY_PATH, encoding="utf-8") as f:
            return json.load(f)
    return {"devices": {}}


def _save_registry(data: Dict[str, Any]) -> None:
    with open(REGISTRY_PATH, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)


# ── Models ────────────────────────────────────────────────────────────────

class DeviceInfo(BaseModel):
    device_id:   str
    name:        Optional[str] = None
    description: Optional[str] = None
    firmware:    Optional[str] = None
    tags:        List[str]     = []


class EmotionPushRequest(BaseModel):
    emotion:   str
    smooth:    bool  = True
    intensity: int   = 50
    duration:  int   = 0


# ── Endpoints ─────────────────────────────────────────────────────────────

@router.get("/", summary="List all registered devices")
async def list_devices():
    reg = _load_registry()
    return {"devices": list(reg["devices"].values())}


@router.post("/register", summary="Register a new device")
async def register_device(info: DeviceInfo):
    reg = _load_registry()
    reg["devices"][info.device_id] = info.model_dump()
    _save_registry(reg)
    logger.info("Registered device: %s", info.device_id)
    return {"status": "registered", "device_id": info.device_id}


@router.delete("/{device_id}", summary="Remove a device")
async def remove_device(device_id: str):
    reg = _load_registry()
    if device_id not in reg["devices"]:
        raise HTTPException(status_code=404, detail="Device not found")
    del reg["devices"][device_id]
    _save_registry(reg)
    return {"status": "removed", "device_id": device_id}


@router.post("/{device_id}/emotion", summary="Push emotion to a specific device")
async def push_emotion(device_id: str, req: EmotionPushRequest, request: Request):
    manager = request.app.state.ws_manager
    sent = await manager.send_emotion(device_id, {
        "emotion":   req.emotion,
        "smooth":    req.smooth,
        "intensity": req.intensity,
        "duration":  req.duration,
    })
    if sent == 0:
        raise HTTPException(status_code=404,
                            detail=f"No active WebSocket for device '{device_id}'")
    return {"status": "sent", "device_id": device_id, "clients_reached": sent}


@router.post("/broadcast/emotion", summary="Push emotion to all connected devices")
async def broadcast_emotion(req: EmotionPushRequest, request: Request):
    manager = request.app.state.ws_manager
    total = await manager.broadcast_emotion({
        "emotion":   req.emotion,
        "smooth":    req.smooth,
        "intensity": req.intensity,
        "duration":  req.duration,
    })
    return {"status": "broadcast", "clients_reached": total}
