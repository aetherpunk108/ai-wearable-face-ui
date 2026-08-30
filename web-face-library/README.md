# Web Face Library

Reusable face renderer that mirrors the wearable's visual language in any modern browser.

## Features
- 11 built-in emotions with smooth transitions.
- SVG face rendering with CSS particle and glow effects.
- Cursor tracking for lightweight gaze following.
- Zero runtime dependencies.

## Quick start
```bash
cd web-face-library
python3 -m http.server 4173
```
Open `http://localhost:4173`.

## Programmatic usage
```js
import FaceUI from './face.js';

const face = new FaceUI(document.getElementById('face'), {
  initialEmotion: 'happy'
});

face.setEmotion('love', 0.9).trackCursor(true);
```

## Data-driven emotions
Load `emotions.json` to override or extend the default expressions.
