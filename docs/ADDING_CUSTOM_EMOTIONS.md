# Adding Custom Emotions

## Step 1 – Python API Server

Add the new emotion to the keyword map in `api-server/llm_routes/emotion_extractor.py`:

```python
EMOTIONS_MAP["ecstatic"] = [
    "ecstatic", "overjoyed", "over the moon", "beyond happy", "euphoric"
]
```

## Step 2 – Web Face Library

Add a definition in `web-face-library/emotion-definitions.js`:

```js
export const EMOTIONS = {
    // ... existing emotions ...

    ecstatic: {
        bgColor:    '#0a1530',
        eyeColor:   '#ffff00',
        eyeHeight:  1.5,
        eyeTilt:    -0.1,
        browLeft:   1.0,
        browRight:  1.0,
        mouthCurve: 1.5,
        blush:      0.7,
        sparkle:    1.0,
        intensity:  100,
    },
};
```

| Parameter | Range | Effect |
|-----------|-------|--------|
| `eyeHeight` | 0.02 – 1.5 | Eye openness (0.02 = closed blink, 1.5 = very wide) |
| `mouthCurve` | -1.5 – 1.5 | Mouth shape (+= smile, -= frown) |
| `browLeft/Right` | -1.0 – 1.0 | Eyebrow position (-= angry, += raised) |
| `blush` | 0.0 – 1.0 | Cheek blush opacity |
| `sparkle` | 0.0 – 1.0 | Sparkle particle density |
| `intensity` | 0 – 100 | Default intensity when not overridden |

## Step 3 – ESP32 Firmware

Add to the enum in `esp32-firmware/emotion_receiver/include/emotion_handler.h`:

```c
typedef enum {
    // ... existing emotions ...
    EMOTION_ECSTATIC,   // ← add before EMOTION_COUNT
    EMOTION_COUNT
} emotion_id_t;
```

Add to the name table in `emotion_handler.c`:

```c
static const char *EMOTION_NAMES[EMOTION_COUNT] = {
    // ...
    [EMOTION_ECSTATIC] = "ecstatic",
};
```

Map to your `lvgl_kawaii_face` enum in `emotion_handler_apply()`:

```c
// If lvgl_kawaii_face exposes a matching state:
case EMOTION_ECSTATIC:
    face_set_emotion(FACE_ECSTATIC);
    break;
```

## Step 4 – React Dashboard

The dashboard `FaceViewer` reads emotion parameters from hardcoded tables in
`FaceViewer.jsx`. Add your new emotion to `TARGETS`, `EMOTION_COLORS`, and
`BG_COLORS`:

```jsx
// In FaceViewer.jsx
const TARGETS = {
    // ...
    ecstatic: { eyeHeight: 1.5, mouthCurve: 1.5, blush: 0.7, sparkle: 1.0, browLeft: 1.0, browRight: 1.0 },
};
const EMOTION_COLORS = { ecstatic: '#ffff00', /* ... */ };
const BG_COLORS      = { ecstatic: '#0a1530', /* ... */ };
```

## Testing

Add a test case to `tests/test_emotion_extractor.py`:

```python
def test_ecstatic_keywords(self):
    result = extract_emotion("I'm completely ecstatic and overjoyed beyond happy!")
    assert result["emotion"] == "ecstatic"
```

Run:
```bash
pytest tests/test_emotion_extractor.py -v
```
