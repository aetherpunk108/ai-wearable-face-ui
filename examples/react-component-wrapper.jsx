import React, { useEffect, useRef } from 'react';
import FaceUI from '../web-face-library/face.js';

export function FaceComponent({ emotion = 'neutral', intensity = 1, onEmotionChange, trackCursor = false, emotions }) {
  const containerRef = useRef(null);
  const instanceRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return undefined;
    instanceRef.current = new FaceUI(containerRef.current, {
      initialEmotion: emotion,
      intensity,
      emotions
    });
    instanceRef.current.trackCursor(trackCursor);
    instanceRef.current.setEmotion(emotion, intensity);
    onEmotionChange?.({ emotion, intensity });

    return () => {
      instanceRef.current?.destroy();
      instanceRef.current = null;
    };
  }, [emotions]);

  useEffect(() => {
    instanceRef.current?.setEmotion(emotion, intensity);
    onEmotionChange?.({ emotion, intensity });
  }, [emotion, intensity, onEmotionChange]);

  useEffect(() => {
    instanceRef.current?.trackCursor(trackCursor);
  }, [trackCursor]);

  return <div ref={containerRef} aria-label={`Animated face showing ${emotion}`} />;
}

export default FaceComponent;
