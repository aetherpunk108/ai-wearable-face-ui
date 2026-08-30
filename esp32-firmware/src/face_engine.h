#pragma once

#include <lvgl.h>
#include "expressions.h"

namespace faceui {

class FaceEngine {
 public:
  explicit FaceEngine(lv_obj_t *parent);

  void begin();
  void update(uint32_t nowMs);
  void setEmotion(const String &name, float intensity = 1.0f);
  void setEmotion(EmotionId emotion, float intensity = 1.0f);
  EmotionId currentEmotion() const { return activeEmotion_; }
  const char *currentEmotionName() const;
  float currentIntensity() const { return currentIntensity_; }

 private:
  struct InterpolatedState {
    float eyeWidth;
    float eyeHeight;
    float pupilScale;
    float eyeTilt;
    float eyeOpenness;
    float eyeSpacing;
    float mouthWidth;
    float mouthHeight;
    float mouthCurve;
    float mouthOpen;
    float mouthYOffset;
    float browOffsetY;
    float browInnerTilt;
    float browOuterTilt;
    float browThickness;
  };

  static void drawEvent(lv_event_t *event);
  void render(lv_layer_t *layer);
  InterpolatedState blendedState(float blend) const;
  float normalizedTransitionProgress(uint32_t nowMs) const;
  lv_point_t eyeCenter(const InterpolatedState &state, bool left) const;

  lv_obj_t *canvas_ = nullptr;
  EmotionId activeEmotion_ = EmotionId::Neutral;
  EmotionId targetEmotion_ = EmotionId::Neutral;
  EmotionId sourceEmotion_ = EmotionId::Neutral;
  float currentIntensity_ = 1.0f;
  float targetIntensity_ = 1.0f;
  uint32_t transitionStartMs_ = 0;
  uint32_t lastBlinkMs_ = 0;
  bool forceWink_ = false;
};

}  // namespace faceui
