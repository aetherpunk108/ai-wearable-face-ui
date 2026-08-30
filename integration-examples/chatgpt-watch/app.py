"""
chatgpt-watch/app.py  –  ChatGPT-powered animated wearable watch.

Demonstrates end-to-end flow:
  1. User sends a message via HTTP.
  2. The message is sent to ChatGPT.
  3. The reply is analysed for emotion.
  4. The emotion is pushed in real-time to a connected ESP32 wearable.

Usage:
    pip install fastapi uvicorn openai python-dotenv
    export OPENAI_API_KEY=sk-...
    uvicorn app:app --reload --port 8081

Then open http://localhost:8081 in a browser.
"""

from __future__ import annotations

import os
import sys

# Allow importing shared modules from api-server/
sys.path.insert(0, str(__file__[:__file__.rfind("/")] + "/../../api-server"))

from pathlib import Path
from typing import Optional

import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.responses import HTMLResponse
from pydantic import BaseModel

from llm_routes.emotion_extractor import extract_emotion
from websocket_sync import ConnectionManager

app = FastAPI(title="ChatGPT Watch Demo")
manager = ConnectionManager()
app.state.ws_manager = manager

from fastapi import WebSocket, WebSocketDisconnect


@app.websocket("/ws/device/{device_id}")
async def device_ws(websocket: WebSocket, device_id: str):
    await manager.connect(device_id, websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(device_id, websocket)


class ChatMsg(BaseModel):
    message:   str
    device_id: Optional[str] = "demo-watch"


@app.post("/chat")
async def chat(req: ChatMsg):
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise HTTPException(status_code=503, detail="OPENAI_API_KEY not set")

    import openai
    client = openai.AsyncOpenAI(api_key=api_key)
    completion = await client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {"role": "system", "content": "You are a cheerful, expressive AI assistant for a smart watch."},
            {"role": "user",   "content": req.message},
        ],
    )
    reply = completion.choices[0].message.content or ""
    result = extract_emotion(reply)

    await manager.send_emotion(req.device_id or "demo-watch", {
        "emotion":   result["emotion"],
        "intensity": result["intensity"],
        "smooth":    True,
        "metadata":  {"source": "chatgpt", "text": reply[:200]},
    })

    return {"reply": reply, **result}


@app.get("/", response_class=HTMLResponse)
async def index():
    return """<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><title>ChatGPT Watch</title>
<style>body{font-family:sans-serif;max-width:640px;margin:2rem auto;background:#0a0a1a;color:#e0e0ff}
input,button{padding:.5rem .8rem;font-size:1rem}
input{width:70%;background:#111;color:#fff;border:1px solid #444;border-radius:.3rem}
button{background:#4fc3f7;border:none;cursor:pointer;border-radius:.3rem}
#log{margin-top:1rem;font-size:.85rem;opacity:.8;white-space:pre-wrap}</style>
</head><body>
<h2>🤖 ChatGPT Watch Demo</h2>
<p>Connect your ESP32 wearable to <code>ws://this-host:8081/ws/device/demo-watch</code></p>
<div><input id="msg" placeholder="Say something…">
<button onclick="send()">Send</button></div>
<div id="log"></div>
<script>
async function send(){
  const msg=document.getElementById('msg').value.trim();
  if(!msg)return;
  const r=await fetch('/chat',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({message:msg,device_id:'demo-watch'})});
  const d=await r.json();
  document.getElementById('log').textContent+=
    '\\nYou: '+msg+'\\nBot: '+d.reply+'\\nEmotion: '+d.emotion+' ('+d.intensity+')\\n---';
  document.getElementById('msg').value='';
}
document.getElementById('msg').addEventListener('keydown',e=>{if(e.key==='Enter')send();});
</script></body></html>"""


if __name__ == "__main__":
    uvicorn.run("app:app", host="0.0.0.0", port=8081, reload=True)
