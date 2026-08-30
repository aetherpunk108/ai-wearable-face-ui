# Emotion Protocol Specification

Version 1.0

## JSON Schema

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["emotion"],
  "properties": {
    "emotion": {
      "type": "string",
      "enum": [
        "neutral","happy","sad","angry","surprised","love",
        "confused","sleepy","excited","wink","playful","scared",
        "bored","proud","embarrassed","thinking"
      ],
      "description": "Target emotion state"
    },
    "smooth": {
      "type": "boolean",
      "default": true,
      "description": "Interpolate (lerp) between current and target state"
    },
    "intensity": {
      "type": "integer",
      "minimum": 0,
      "maximum": 100,
      "default": 50,
      "description": "Modulates blush, sparkle, and eye-glow intensity"
    },
    "duration": {
      "type": "integer",
      "minimum": 0,
      "default": 0,
      "description": "Hold duration in milliseconds. 0 = hold indefinitely"
    },
    "metadata": {
      "type": "object",
      "properties": {
        "source":     { "type": "string" },
        "confidence": { "type": "number", "minimum": 0, "maximum": 1 },
        "text":       { "type": "string" },
        "timestamp":  { "type": "string", "format": "date-time" }
      }
    }
  }
}
```

## Example Payloads

### Minimal
```json
{ "emotion": "happy" }
```

### Full
```json
{
  "emotion":   "excited",
  "smooth":    true,
  "intensity": 90,
  "duration":  3000,
  "metadata": {
    "source":     "chatgpt",
    "confidence": 0.92,
    "text":       "I'm so excited about this!",
    "timestamp":  "2026-08-30T12:00:00Z"
  }
}
```

## Transport

- **WebSocket**: `ws://<server>:8080/ws/device/<device_id>` — real-time push (server → device).
- **REST**: `POST /api/devices/{device_id}/emotion` — one-shot HTTP trigger.

## Emotion Reference

| Name | Typical Triggers | ESP32 Face Effect |
|------|-----------------|-------------------|
| neutral | idle, between states | flat expression |
| happy | positive keywords | smile, blush |
| sad | sad/grief keywords | frown, blue tint |
| angry | angry/rage keywords | furrowed brows, red tint |
| surprised | shock/wow keywords | wide eyes, raised brows |
| love | love/heart keywords | sparkles, heavy blush |
| confused | confused/puzzled | asymmetric brows |
| sleepy | tired/exhausted | half-closed eyes |
| excited | thrilled/pumped | sparkles, wide smile |
| wink | wink/flirt | one eye animated |
| playful | silly/funny | asymmetric smile |
| scared | fear/terrified | very wide eyes, frown |
| bored | bored/dull | heavy-lidded, flat |
| proud | proud/success | confident smile |
| embarrassed | oops/awkward | max blush |
| thinking | pondering/hmm | raised single brow |
