# Architecture

## Overview
The system is split into three synchronized layers:

1. **ESP32 firmware** renders the face locally on a 460px circular GC9A01 using LVGL v9.
2. **Web face library** provides the same expression language in browsers with SVG + CSS3.
3. **FastAPI server** acts as the state broker, exposing REST and WebSocket APIs plus LLM-aware parsing helpers.

## State model
A shared emotion state contains:
- `emotion` name
- `intensity` from 0.0 to 1.0
- `source`
- `updated_at`
- optional metadata

## Data flow
- An LLM response reaches the API server.
- `llm_bridge.py` normalizes provider-specific phrasing.
- `emotion_parser.py` converts the text into a structured emotion result.
- `websocket_sync.py` broadcasts the new state to web dashboards and ESP32 clients.
- Device and browser renderers interpolate to the target expression at 60 FPS.

## Extensibility
- Add new render traits in `expressions.h` and `emotions.json`.
- Swap WiFi/BLE command sources without changing the face engine.
- Embed `face.js` inside React through `examples/react-component-wrapper.jsx`.
