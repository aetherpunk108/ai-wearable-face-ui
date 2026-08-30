# Web Library Usage

## Basic embed
```html
<div id="face"></div>
<script type="module">
  import FaceUI from './face.js';
  const face = new FaceUI(document.getElementById('face'));
  face.setEmotion('happy', 0.9).trackCursor(true);
</script>
```

## Emotion updates
Call `setEmotion(name, intensity)` whenever your assistant state changes. The renderer interpolates between poses and color palettes automatically.

## Custom emotion maps
```js
const custom = await FaceUI.loadEmotionDefinitions('./emotions.json');
const face = new FaceUI(host, { emotions: custom, initialEmotion: 'thinking' });
```

## Styling
Use `styles.css` for the full wearable look, or copy only the `.face-shell`, `.face-stage`, and particle styles into an existing design system.
