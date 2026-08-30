# AI Wearable Face UI – Architecture

## System Overview

```
┌──────────────────────────────────────────────────────────────┐
│              LLM APIs (ChatGPT / Gemini / Claude)            │
└───────────────────────────┬──────────────────────────────────┘
                            │ HTTP response text
                            ▼
┌──────────────────────────────────────────────────────────────┐
│                Python API Server (FastAPI)                   │
│                                                              │
│  ┌─────────────────┐  ┌──────────────────┐                  │
│  │  LLM Routes     │  │  Device Routes   │                  │
│  │  /api/llm/*     │  │  /api/devices/*  │                  │
│  └────────┬────────┘  └─────────┬────────┘                  │
│           │ extract_emotion()   │ device_registry.json       │
│           └──────────┬──────────┘                           │
│                      ▼                                       │
│           ┌──────────────────────┐                          │
│           │  ConnectionManager   │                          │
│           │  (WebSocket sync)    │                          │
│           └──────────┬───────────┘                          │
└──────────────────────┼───────────────────────────────────────┘
                       │  JSON over WebSocket
           ┌───────────┴────────────┐
           ▼                        ▼
┌──────────────────┐    ┌──────────────────────────┐
│  ESP32 Wearable  │    │   Web Dashboard (React)  │
│                  │    │   Web Face Library (JS)  │
│  emotion_handler │    │   FaceViewer component   │
│  lvgl_kawaii_face│    │   face-engine.js         │
└──────────────────┘    └──────────────────────────┘
```

## Layers

### 1. LLM Integration Layer (`api-server/llm_routes/`)
- Sends user messages to OpenAI / Gemini / Claude.
- Passes the LLM response text through `emotion_extractor.py`.
- Publishes detected emotion to connected devices via WebSocket.

### 2. WebSocket Sync Layer (`api-server/websocket_sync.py`)
- `ConnectionManager` holds all active WebSocket connections keyed by `device_id`.
- Multiple clients can share the same `device_id` (e.g., a browser preview + ESP32).
- Thread-safe async push with automatic dead-socket cleanup.

### 3. Device Registry Layer (`api-server/device_routes.py`)
- REST CRUD for device metadata (persisted in `device_registry.json`).
- `POST /api/devices/{device_id}/emotion` – push to one device.
- `POST /api/devices/broadcast/emotion`   – push to all devices.

### 4. ESP32 Firmware Layer (`esp32-firmware/emotion_receiver/`)
- `device_config.c` – NVS-backed persistent settings.
- `websocket_client.c` – wraps ESP-IDF WebSocket client, auto-reconnects.
- `emotion_handler.c` – parses JSON, maps name → `emotion_id_t`, calls face API.
- `main.c` – boot sequence: NVS → WiFi → WebSocket → heartbeat loop.

### 5. Web Face Library (`web-face-library/`)
- `face-engine.js` – canvas-based 2D animated face (60 FPS rAF loop).
- `emotion-definitions.js` – 16 emotion presets + `extractEmotion()` helper.
- `styles.css` – dark-theme circular display styling.
- `index.html` – standalone demo (no build step needed).

### 6. Web Dashboard (`web-dashboard/`)
- React 18 single-page app (Vite build).
- `FaceViewer` – canvas animation mirroring ESP32 face.
- `DeviceList`  – polling device registry.
- `ChatInterface` – LLM chat with emotion push to selected device.

## Emotion Protocol

All layers communicate with the same JSON envelope:

```json
{
  "emotion":   "happy",
  "smooth":    true,
  "intensity": 85,
  "duration":  2000,
  "metadata": {
    "source":     "chatgpt",
    "confidence": 0.92,
    "text":       "I'm so happy to help!"
  }
}
```

## Supported Emotions (16)

| ID | Name | Description |
|----|------|-------------|
| 0  | neutral | Default resting face |
| 1  | happy | Smile, blush |
| 2  | sad | Frown, downcast eyes |
| 3  | angry | Furrowed brows, red tint |
| 4  | surprised | Wide eyes, raised brows |
| 5  | love | Heart eyes, sparkles |
| 6  | confused | Asymmetric brows |
| 7  | sleepy | Half-closed eyes |
| 8  | excited | Wide eyes, sparkles, big smile |
| 9  | wink | One eye partially closed |
| 10 | playful | Asymmetric expression |
| 11 | scared | Very wide eyes, frown |
| 12 | bored | Heavy-lidded, flat mouth |
| 13 | proud | Confident smile, golden tint |
| 14 | embarrassed | Heavy blush, downcast |
| 15 | thinking | One raised brow, slight smile |
