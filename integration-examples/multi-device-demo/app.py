"""
multi-device-demo/app.py  –  Control multiple ESP32 wearables simultaneously.

Usage:
    pip install fastapi uvicorn python-dotenv
    uvicorn app:app --reload --port 8083

Then open http://localhost:8083 to control multiple wearables from one dashboard.
"""

from __future__ import annotations

import sys
sys.path.insert(0, str(__file__[:__file__.rfind("/")] + "/../../api-server"))

import uvicorn
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.responses import HTMLResponse
from pydantic import BaseModel
from typing import List, Optional

from websocket_sync import ConnectionManager

app     = FastAPI(title="Multi-Device Demo")
manager = ConnectionManager()
app.state.ws_manager = manager


@app.websocket("/ws/device/{device_id}")
async def device_ws(websocket: WebSocket, device_id: str):
    await manager.connect(device_id, websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(device_id, websocket)


class MultiEmotionReq(BaseModel):
    emotion:    str
    device_ids: Optional[List[str]] = None  # None = broadcast to all
    smooth:     bool = True
    intensity:  int  = 60
    duration:   int  = 0


@app.post("/emit")
async def emit(req: MultiEmotionReq):
    payload = {
        "emotion":   req.emotion,
        "smooth":    req.smooth,
        "intensity": req.intensity,
        "duration":  req.duration,
    }
    if req.device_ids:
        results = {}
        for did in req.device_ids:
            results[did] = await manager.send_emotion(did, payload)
        return {"status": "sent", "results": results}
    else:
        total = await manager.broadcast_emotion(payload)
        return {"status": "broadcast", "clients_reached": total}


@app.get("/devices")
async def list_devices():
    return {"connected": manager.connected_devices()}


@app.get("/", response_class=HTMLResponse)
async def index():
    return """<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><title>Multi-Device Demo</title>
<style>body{font-family:sans-serif;max-width:700px;margin:2rem auto;background:#0a0a1a;color:#e0e0ff}
button{padding:.4rem .9rem;background:#4fc3f7;border:none;border-radius:.3rem;cursor:pointer;margin:.2rem}
#devices{margin:.5rem 0;opacity:.7;font-size:.85rem}
#log{margin-top:1rem;font-size:.8rem;opacity:.7;white-space:pre-wrap}</style>
</head><body>
<h2>🌐 Multi-Device Demo</h2>
<p>Connect wearables to <code>ws://this-host:8083/ws/device/{device_id}</code></p>
<div id="devices">Loading devices…</div>
<div id="btns"></div>
<div id="log"></div>
<script>
const EMOTIONS=['neutral','happy','sad','angry','surprised','love','confused',
  'sleepy','excited','wink','playful','scared','bored','proud','embarrassed','thinking'];
const btns=document.getElementById('btns');
EMOTIONS.forEach(e=>{
  const b=document.createElement('button');
  b.textContent=e;
  b.onclick=()=>emit(e);
  btns.appendChild(b);
});
async function emit(emotion){
  const r=await fetch('/emit',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({emotion,intensity:70})});
  const d=await r.json();
  log('Broadcast '+emotion+' → '+JSON.stringify(d));
}
async function refreshDevices(){
  const r=await fetch('/devices');
  const d=await r.json();
  document.getElementById('devices').textContent=
    'Connected: '+(d.connected.length?d.connected.join(', '):'none');
}
function log(msg){document.getElementById('log').textContent=msg+'\\n'+document.getElementById('log').textContent;}
refreshDevices();setInterval(refreshDevices,3000);
</script></body></html>"""


if __name__ == "__main__":
    uvicorn.run("app:app", host="0.0.0.0", port=8083, reload=True)
