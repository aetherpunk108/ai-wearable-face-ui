# API Documentation

## `POST /emotion`
Sets the current wearable face state.

```json
{
  "emotion": "happy",
  "intensity": 0.85,
  "source": "dashboard",
  "metadata": {"conversation_id": "abc123"}
}
```

## `POST /llm/parse`
Parses LLM output and updates the shared state.

```json
{
  "provider": "claude",
  "text": "I'm thrilled to help — this is going to be great!"
}
```

Response includes `emotion`, `intensity`, `confidence`, and the synchronized `state`.

## `WS /ws`
### Server messages
- `snapshot` — initial state sent on connect
- `emotion_update` — any state change from REST or another socket client
- `pong` — heartbeat response

### Client messages
```json
{"type":"emotion_update","emotion":"wink","intensity":0.9,"source":"kiosk"}
```
