# AI Wearable Face UI

**Full-stack animated face system for AI wearables.**  
Integrates `lvgl_kawaii_face` (ESP32 display rendering) with LLM emotion detection,
real-time WiFi/BLE sync, and a cross-platform web animation library.

---

## What's Included

```
ai-wearable-face-ui/
├── esp32-firmware/          # Option A – ESP32 WiFi emotion receiver
│   ├── emotion_receiver/
│   │   ├── src/             # main.c · emotion_handler.c · websocket_client.c · device_config.c
│   │   ├── include/         # emotion_handler.h · websocket_client.h · device_config.h
│   │   └── CMakeLists.txt
│   └── platformio.ini
│
├── web-face-library/        # Option B – Pure-JS browser face animation (no framework)
│   ├── face-engine.js       # 60 FPS canvas face renderer (16 emotions)
│   ├── emotion-definitions.js  # Emotion presets + extractEmotion() text analysis
│   ├── styles.css
│   ├── index.html           # Standalone demo (no build needed)
│   └── package.json
│
├── api-server/              # Option C – FastAPI orchestration layer
│   ├── app.py               # Main app + WebSocket endpoint
│   ├── websocket_sync.py    # ConnectionManager – push emotions to devices
│   ├── device_routes.py     # Device registry REST API
│   ├── device_registry.json
│   ├── llm_routes/
│   │   ├── emotion_extractor.py  # Shared keyword-based emotion detection
│   │   ├── openai_handler.py     # ChatGPT integration
│   │   ├── gemini_handler.py     # Google Gemini integration
│   │   └── claude_handler.py     # Anthropic Claude integration
│   └── requirements.txt
│
├── web-dashboard/           # React dashboard (Vite)
│   ├── src/
│   │   ├── App.jsx
│   │   └── components/
│   │       ├── FaceViewer.jsx    # Canvas face mirroring the wearable
│   │       ├── DeviceList.jsx    # Connected devices
│   │       └── ChatInterface.jsx # LLM chat + emotion push
│   └── package.json
│
├── integration-examples/
│   ├── chatgpt-watch/       # ChatGPT → animated watch face
│   ├── gemini-wearable/     # Google Gemini → wearable
│   └── multi-device-demo/   # Control multiple ESP32s simultaneously
│
├── tests/
│   └── test_emotion_extractor.py  # 17 pytest unit tests (all passing)
│
└── docs/
    ├── ARCHITECTURE.md
    ├── QUICK_START.md
    ├── ESP32_SETUP.md
    ├── API_DOCUMENTATION.md
    ├── EMOTION_PROTOCOL.md
    ├── ADDING_CUSTOM_EMOTIONS.md
    └── TROUBLESHOOTING.md
```

---

## Supported Emotions (16)

`neutral` · `happy` · `sad` · `angry` · `surprised` · `love` · `confused` ·
`sleepy` · `excited` · `wink` · `playful` · `scared` · `bored` · `proud` ·
`embarrassed` · `thinking`

---

## Quick Start

See **[docs/QUICK_START.md](docs/QUICK_START.md)** for full setup instructions.

### 1-minute web demo (no install)

```bash
cd web-face-library
npx serve .
# Open http://localhost:3000
```

### API server + LLM chat

```bash
cd api-server
pip install -r requirements.txt
export OPENAI_API_KEY=sk-...
uvicorn app:app --host 0.0.0.0 --port 8080 --reload
# Docs: http://localhost:8080/docs
```

### ESP32 firmware

```bash
cd esp32-firmware
pio run -t upload   # PlatformIO
pio device monitor
```

---

## Emotion Protocol (JSON)

```json
{
  "emotion":   "happy",
  "smooth":    true,
  "intensity": 85,
  "duration":  2000,
  "metadata":  { "source": "chatgpt", "confidence": 0.92 }
}
```

See **[docs/EMOTION_PROTOCOL.md](docs/EMOTION_PROTOCOL.md)** for full schema.

---

## Architecture

```
LLM API  →  FastAPI Server  →  WebSocket push  →  ESP32 / Browser
                ↓
         emotion_extractor
         (keyword matching)
```

See **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)** for system diagrams.

---

## Running Tests

```bash
cd ai-wearable-face-ui
pip install pytest
pytest tests/ -v
# 17 passed
```

---

## Docs

| File | Description |
|------|-------------|
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | System design and layer descriptions |
| [QUICK_START.md](docs/QUICK_START.md) | Get running in 5 minutes |
| [ESP32_SETUP.md](docs/ESP32_SETUP.md) | Wiring, IDF setup, component integration |
| [API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md) | REST + WebSocket API reference |
| [EMOTION_PROTOCOL.md](docs/EMOTION_PROTOCOL.md) | JSON schema, emotion table |
| [ADDING_CUSTOM_EMOTIONS.md](docs/ADDING_CUSTOM_EMOTIONS.md) | Extend with new emotions |
| [TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md) | Common issues and fixes |

---

## License

MIT
