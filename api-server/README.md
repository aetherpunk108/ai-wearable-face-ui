# API Server

FastAPI control plane that keeps browser clients, demos, and ESP32 devices synchronized.

## Endpoints
- `POST /emotion` — set an emotion directly.
- `POST /llm/parse` — extract an emotion from LLM output using provider-aware preprocessors.
- `GET /status` — inspect the current state and active WebSocket connection count.
- `WS /ws` — receive state snapshots and real-time emotion updates.

## Run
```bash
cd api-server
python3 -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

## Example request
```bash
curl -X POST http://localhost:8000/emotion \
  -H 'Content-Type: application/json' \
  -d '{"emotion":"excited","intensity":0.92,"source":"demo"}'
```
