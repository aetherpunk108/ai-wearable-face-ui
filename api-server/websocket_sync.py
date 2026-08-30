"""
websocket_sync.py  –  Connection manager for real-time emotion push.
"""

from __future__ import annotations

import json
import logging
from collections import defaultdict
from typing import Any, Dict, List

from fastapi import WebSocket

logger = logging.getLogger("ws_sync")


class ConnectionManager:
    """
    Manages all active WebSocket connections keyed by device_id.
    Multiple tabs / clients may connect with the same device_id.
    """

    def __init__(self) -> None:
        self._connections: Dict[str, List[WebSocket]] = defaultdict(list)

    async def connect(self, device_id: str, websocket: WebSocket) -> None:
        await websocket.accept()
        self._connections[device_id].append(websocket)
        logger.info("WS connected: device=%s total_sockets=%d",
                    device_id, len(self._connections[device_id]))

    def disconnect(self, device_id: str, websocket: WebSocket) -> None:
        if device_id in self._connections:
            self._connections[device_id].discard(websocket) \
                if hasattr(self._connections[device_id], 'discard') \
                else self._connections[device_id].remove(websocket)
            if not self._connections[device_id]:
                del self._connections[device_id]

    async def send_emotion(self, device_id: str, payload: Dict[str, Any]) -> int:
        """
        Push an emotion payload to all WebSockets registered for *device_id*.

        Returns the number of clients reached.
        """
        text    = json.dumps(payload)
        sockets = list(self._connections.get(device_id, []))
        sent    = 0
        dead: List[WebSocket] = []

        for ws in sockets:
            try:
                await ws.send_text(text)
                sent += 1
            except Exception as exc:
                logger.warning("WS send failed for %s: %s", device_id, exc)
                dead.append(ws)

        for ws in dead:
            self.disconnect(device_id, ws)

        return sent

    async def broadcast_emotion(self, payload: Dict[str, Any]) -> int:
        """Push an emotion payload to ALL connected devices."""
        total = 0
        for device_id in list(self._connections):
            total += await self.send_emotion(device_id, payload)
        return total

    def device_count(self) -> int:
        return len(self._connections)

    def connected_devices(self) -> List[str]:
        return list(self._connections.keys())
