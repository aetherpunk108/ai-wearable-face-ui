# Troubleshooting

## ESP32

### Device does not connect to WiFi
- Double-check `wifi_ssid` and `wifi_password` in NVS (or in `device_config_defaults()`).
- Ensure the router uses WPA2-PSK.
- Watch `idf.py monitor` – look for `WiFi retry` messages.

### WebSocket connects then immediately drops
- Verify `server_url` starts with `ws://` (not `http://`).
- Check server is reachable from the ESP32 subnet: `ping <server-ip>`.
- Increase `WS_RECONNECT_INTERVAL_MS` if the server is slow to respond.

### `emotion_handler_apply_json` returns `ESP_ERR_INVALID_ARG`
- The payload is not valid JSON.  Log the raw string: `ESP_LOGI(TAG, "raw: %s", data)`.
- Confirm the server is sending text frames (opcode 0x01), not binary.

### LVGL face does not update
- Confirm `face_set_emotion()` (or your equivalent) is being called from a
  FreeRTOS task that is not blocked.
- LVGL must be ticked via `lv_timer_handler()` regularly (≥ 5 ms).

---

## Python API Server

### `503 Service Unavailable` on LLM endpoints
- Environment variable not set.  Check:
  ```bash
  echo $OPENAI_API_KEY
  echo $GEMINI_API_KEY
  echo $ANTHROPIC_API_KEY
  ```

### `404 No active WebSocket for device`
- The ESP32 is not connected or has a different `device_id`.
  Check `/health` to see how many devices are connected.
- Confirm `device_id` in the REST call matches the path used in `ws_client_init()`.

### `ImportError: No module named 'openai'`
- Install optional dependencies: `pip install openai google-generativeai anthropic`.

---

## Web Face Library

### Canvas is blank
- Check browser console for errors.
- Ensure `<script type="module">` is used (ES modules required).
- Verify the container element exists before `new FaceEngine(...)` is called.

### Emotion buttons do nothing
- Confirm `emotion-definitions.js` is importable (same origin or CORS headers set).

### WebSocket connection fails in browser
- CORS: ensure the server's CORS middleware allows your origin.
- Mixed content: browser blocks `ws://` from `https://` pages.  Use `wss://` with TLS.

---

## Web Dashboard

### Blank page after `npm run dev`
- Run `npm install` first.
- Check for TypeScript/JSX errors in the Vite console.

### API calls return `Network Error`
- Vite proxy is configured for `localhost:8080`.  Start the API server first.
- Or set `VITE_API_URL=http://<server-ip>:8080` in a `.env` file.
