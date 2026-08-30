from __future__ import annotations

import asyncio
import logging
from typing import Any

from fastapi import WebSocket

logger = logging.getLogger(__name__)


class WebSocketSyncManager:
    def __init__(self) -> None:
        self._connections: set[WebSocket] = set()
        self._lock = asyncio.Lock()

    @property
    def connection_count(self) -> int:
        return len(self._connections)

    async def connect(self, websocket: WebSocket) -> None:
        await websocket.accept()
        async with self._lock:
            self._connections.add(websocket)

    async def disconnect(self, websocket: WebSocket) -> None:
        async with self._lock:
            self._connections.discard(websocket)

    async def broadcast(self, message: dict[str, Any]) -> None:
        if not self._connections:
            return
        stale: list[WebSocket] = []
        for websocket in list(self._connections):
            try:
                await websocket.send_json(message)
            except Exception as exc:  # pragma: no cover - depends on transport/backend behavior
                if isinstance(exc, RuntimeError) and "not connected" in str(exc).lower():
                    stale.append(websocket)
                else:
                    logger.warning("Dropping websocket during broadcast: %s", exc)
                    stale.append(websocket)
        for websocket in stale:
            await self.disconnect(websocket)

    async def push_state(self, websocket: WebSocket, message: dict[str, Any]) -> None:
        await websocket.send_json(message)
