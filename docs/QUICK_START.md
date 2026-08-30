# Quick Start

## Prerequisites

- Python 3.10+
- Node.js 18+ (for web dashboard)
- PlatformIO or ESP-IDF 5.x (for ESP32 firmware)

## 1. Start the API Server

```bash
cd api-server
pip install -r requirements.txt

# Set API keys (only for the LLMs you want to use)
export OPENAI_API_KEY=sk-...
export GEMINI_API_KEY=AIza...
export ANTHROPIC_API_KEY=sk-ant-...

uvicorn app:app --host 0.0.0.0 --port 8080 --reload
```

API docs: http://localhost:8080/docs

## 2. Open the Web Demo (no build required)

```bash
cd web-face-library
npx serve .
# Open http://localhost:3000
```

Or add `?ws=ws://localhost:8080/ws/device/my-face` to connect to the server.

## 3. Build the Web Dashboard

```bash
cd web-dashboard
npm install
npm run dev
# Open http://localhost:5173
```

## 4. Flash the ESP32 Firmware

```bash
cd esp32-firmware
# Edit emotion_receiver/src/main.c and update WiFi credentials,
# or set them via device_config_defaults() before first boot.
pio run -t upload
pio device monitor
```

The ESP32 will:
1. Connect to your WiFi.
2. Open a WebSocket to `ws://<server>:8080/ws/device/<device_id>`.
3. On each incoming emotion JSON → call `face_set_emotion()` on the display.

## 5. Try the Integration Examples

```bash
# ChatGPT animated watch
cd integration-examples/chatgpt-watch
pip install fastapi uvicorn openai
export OPENAI_API_KEY=sk-...
uvicorn app:app --port 8081
# Open http://localhost:8081

# Google Gemini wearable
cd integration-examples/gemini-wearable
pip install fastapi uvicorn google-generativeai
export GEMINI_API_KEY=AIza...
uvicorn app:app --port 8082

# Multi-device dashboard
cd integration-examples/multi-device-demo
pip install fastapi uvicorn
uvicorn app:app --port 8083
```
