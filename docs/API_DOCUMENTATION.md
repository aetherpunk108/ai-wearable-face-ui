# API Documentation

Base URL: `http://localhost:8080`

Interactive docs: `http://localhost:8080/docs`

---

## LLM Endpoints

### `POST /api/llm/openai/chat`

Send a message to ChatGPT and receive emotion-tagged response.

**Request body:**
```json
{
  "message":   "Tell me something funny!",
  "model":     "gpt-4o-mini",
  "device_id": "my-wearable"
}
```

**Response:**
```json
{
  "reply":      "Why don't scientists trust atoms? Because they make up everything!",
  "emotion":    "happy",
  "intensity":  72,
  "confidence": 0.667
}
```

---

### `POST /api/llm/gemini/chat`

Same contract as `/openai/chat`, targets Google Gemini.

```json
{ "message": "...", "model": "gemini-1.5-flash", "device_id": "..." }
```

---

### `POST /api/llm/claude/chat`

Same contract, targets Anthropic Claude.

```json
{ "message": "...", "model": "claude-3-haiku-20240307", "max_tokens": 512, "device_id": "..." }
```

---

## Device Endpoints

### `GET /api/devices/`

List all registered devices.

**Response:**
```json
{
  "devices": [
    { "device_id": "esp32-01", "name": "My Watch", "firmware": "1.0.0", "tags": ["wrist"] }
  ]
}
```

---

### `POST /api/devices/register`

Register a device.

```json
{
  "device_id":   "esp32-01",
  "name":        "My Watch",
  "description": "Left wrist wearable",
  "firmware":    "1.0.0",
  "tags":        ["wrist", "production"]
}
```

---

### `DELETE /api/devices/{device_id}`

Remove a device from the registry.

---

### `POST /api/devices/{device_id}/emotion`

Push emotion to a specific device (device must have an active WebSocket).

```json
{
  "emotion":   "happy",
  "smooth":    true,
  "intensity": 80,
  "duration":  2000
}
```

**Response:**
```json
{ "status": "sent", "device_id": "esp32-01", "clients_reached": 1 }
```

---

### `POST /api/devices/broadcast/emotion`

Push emotion to **all** connected devices.

---

## WebSocket

### `WS /ws/device/{device_id}`

Persistent connection for a wearable or browser client.

**Server → client push:**
```json
{
  "emotion":   "excited",
  "smooth":    true,
  "intensity": 90,
  "duration":  3000,
  "metadata":  { "source": "chatgpt", "confidence": 0.85, "text": "…" }
}
```

**Client → server ACK (optional):**
```json
{ "ack": true, "device_id": "esp32-01" }
```

---

## Health

### `GET /health`

```json
{ "status": "ok", "devices": 3 }
```
