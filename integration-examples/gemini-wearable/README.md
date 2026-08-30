# Gemini Wearable Demo

Google Gemini integration that drives an animated wearable face in real-time.

## Setup

```bash
pip install fastapi uvicorn google-generativeai python-dotenv
export GEMINI_API_KEY=AIza...
uvicorn app:app --reload --port 8082
```

Open **http://localhost:8082** and connect your ESP32 to:
```
ws://your-server-ip:8082/ws/device/gemini-wearable
```
