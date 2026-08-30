"""
gemini-wearable/app.py  –  Google Gemini animated wearable demo.

Usage:
    pip install fastapi uvicorn google-generativeai python-dotenv
    export GEMINI_API_KEY=AIza...
    uvicorn app:app --reload --port 8082
"""

from __future__ import annotations

import os
import sys
sys.path.insert(0, str(__file__[:__file__.rfind("/")] + "/../../api-server"))

from typing import Optional

import uvicorn
from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.responses import HTMLResponse
from pydantic import BaseModel

from llm_routes.emotion_extractor import extract_emotion
from websocket_sync import ConnectionManager

app     = FastAPI(title="Gemini Wearable Demo")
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


class GeminiMsg(BaseModel):
    message:   str
    device_id: Optional[str] = "gemini-wearable"


@app.post("/chat")
async def chat(req: GeminiMsg):
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise HTTPException(status_code=503, detail="GEMINI_API_KEY not set")

    import google.generativeai as genai
    genai.configure(api_key=api_key)
    model  = genai.GenerativeModel("gemini-1.5-flash")
    result = model.generate_content(req.message)
    reply  = result.text or ""

    extracted = extract_emotion(reply)
    await manager.send_emotion(req.device_id or "gemini-wearable", {
        "emotion":   extracted["emotion"],
        "intensity": extracted["intensity"],
        "smooth":    True,
        "metadata":  {"source": "gemini", "text": reply[:200]},
    })
    return {"reply": reply, **extracted}


@app.get("/", response_class=HTMLResponse)
async def index():
    return """<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><title>Gemini Wearable</title>
<style>body{font-family:sans-serif;max-width:640px;margin:2rem auto;background:#0a0a1a;color:#e0e0ff}
input,button{padding:.5rem .8rem;font-size:1rem}
input{width:70%;background:#111;color:#fff;border:1px solid #444;border-radius:.3rem}
button{background:#69f0ae;border:none;cursor:pointer;border-radius:.3rem;color:#000}
#log{margin-top:1rem;font-size:.85rem;opacity:.8;white-space:pre-wrap}</style>
</head><body>
<h2>💎 Gemini Wearable Demo</h2>
<div><input id="msg" placeholder="Ask Gemini anything…">
<button onclick="send()">Send</button></div>
<div id="log"></div>
<script>
async function send(){
  const msg=document.getElementById('msg').value.trim();
  if(!msg)return;
  const r=await fetch('/chat',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({message:msg})});
  const d=await r.json();
  document.getElementById('log').textContent+=
    '\\nYou: '+msg+'\\nGemini: '+d.reply+'\\nEmotion: '+d.emotion+'\\n---';
  document.getElementById('msg').value='';
}
document.getElementById('msg').addEventListener('keydown',e=>{if(e.key==='Enter')send();});
</script></body></html>"""


if __name__ == "__main__":
    uvicorn.run("app:app", host="0.0.0.0", port=8082, reload=True)
