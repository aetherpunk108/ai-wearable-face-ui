# Custom Emotions Tutorial

1. Copy an existing block from `web-face-library/emotions.json`.
2. Give it a unique key such as `curious` or `determined`.
3. Tune these sections:
   - `eye`: shape, width, height, openness, tilt, pupil scale
   - `mouth`: curve, width, height, open amount, vertical position
   - `eyebrow`: offset and tilts
   - `colors`: background, feature, accent, glow
4. Add matching CSS motion if the emotion needs its own ambient effect.
5. For ESP32 parity, duplicate the same values in `esp32-firmware/src/expressions.h`.

Tip: keep `duration` between 140 and 420ms for responsive but smooth transitions.
