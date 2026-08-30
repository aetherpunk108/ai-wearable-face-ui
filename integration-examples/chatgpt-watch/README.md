# ChatGPT Watch Demo

Demonstrates a ChatGPT-powered animated wearable watch face.

## Setup

```bash
pip install fastapi uvicorn openai python-dotenv
export OPENAI_API_KEY=sk-...
uvicorn app:app --reload --port 8081
```

Then open **http://localhost:8081** in a browser.

Connect your ESP32 wearable to:
```
ws://your-server-ip:8081/ws/device/demo-watch
```

## How it works

1. User sends a message in the browser.
2. The server forwards it to ChatGPT (`gpt-4o-mini`).
3. The response is analysed for emotion using keyword matching.
4. The detected emotion is pushed over WebSocket to the ESP32.
5. The ESP32 calls `face_set_emotion()` on the `lvgl_kawaii_face` component.
