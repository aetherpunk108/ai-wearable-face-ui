#include "face_engine.h"

#include <cmath>

namespace faceui {
namespace {
constexpr int kScreenSize = 460;
constexpr int kCenter = kScreenSize / 2;
constexpr int kFaceRadius = 214;

float easeInOut(float t) {
  return t < 0.5f ? 2.0f * t * t : 1.0f - std::pow(-2.0f * t + 2.0f, 2.0f) / 2.0f;
}

float lerp(float a, float b, float t) {
  return a + (b - a) * t;
}

lv_point_t rotateOffset(float x, float y, float radians) {
  return {static_cast<int32_t>(std::round(x * std::cos(radians) - y * std::sin(radians))),
          static_cast<int32_t>(std::round(x * std::sin(radians) + y * std::cos(radians)))};
}
}  // namespace

FaceEngine::FaceEngine(lv_obj_t *parent) {
  canvas_ = lv_obj_create(parent);
}

void FaceEngine::begin() {
  lv_obj_remove_style_all(canvas_);
  lv_obj_set_size(canvas_, kScreenSize, kScreenSize);
  lv_obj_center(canvas_);
  lv_obj_add_flag(canvas_, LV_OBJ_FLAG_CLICKABLE);
  lv_obj_add_event_cb(canvas_, drawEvent, LV_EVENT_DRAW_MAIN, this);
}

void FaceEngine::setEmotion(const String &name, float intensity) {
  setEmotion(emotionByName(name).id, intensity);
}

void FaceEngine::setEmotion(EmotionId emotion, float intensity) {
  sourceEmotion_ = activeEmotion_;
  targetEmotion_ = emotion;
  targetIntensity_ = constrain(intensity, 0.0f, 1.0f);
  transitionStartMs_ = millis();
  forceWink_ = emotion == EmotionId::Wink;
}

const char *FaceEngine::currentEmotionName() const {
  return emotionById(activeEmotion_).name;
}

float FaceEngine::normalizedTransitionProgress(uint32_t nowMs) const {
  const auto &target = emotionById(targetEmotion_);
  const float duration = target.animation.transitionMs <= 0 ? 1.0f : target.animation.transitionMs;
  return constrain((nowMs - transitionStartMs_) / duration, 0.0f, 1.0f);
}

FaceEngine::InterpolatedState FaceEngine::blendedState(float blend) const {
  const auto &from = emotionById(sourceEmotion_);
  const auto &to = emotionById(targetEmotion_);
  return {
      lerp(from.eyes.width, to.eyes.width, blend),
      lerp(from.eyes.height, to.eyes.height, blend),
      lerp(from.eyes.pupilScale, to.eyes.pupilScale, blend),
      lerp(from.eyes.tilt, to.eyes.tilt, blend),
      lerp(from.eyes.openness, to.eyes.openness, blend),
      lerp(from.eyes.spacing, to.eyes.spacing, blend),
      lerp(from.mouth.width, to.mouth.width, blend),
      lerp(from.mouth.height, to.mouth.height, blend),
      lerp(from.mouth.curve, to.mouth.curve, blend),
      lerp(from.mouth.open, to.mouth.open, blend),
      lerp(from.mouth.yOffset, to.mouth.yOffset, blend),
      lerp(from.brows.offsetY, to.brows.offsetY, blend),
      lerp(from.brows.innerTilt, to.brows.innerTilt, blend),
      lerp(from.brows.outerTilt, to.brows.outerTilt, blend),
      lerp(from.brows.thickness, to.brows.thickness, blend),
  };
}

lv_point_t FaceEngine::eyeCenter(const InterpolatedState &state, bool left) const {
  const int spacing = static_cast<int>(state.eyeSpacing * 0.5f);
  return {left ? kCenter - spacing : kCenter + spacing, kCenter - 42};
}

void FaceEngine::update(uint32_t nowMs) {
  const float progress = easeInOut(normalizedTransitionProgress(nowMs));
  if (progress >= 1.0f) {
    activeEmotion_ = targetEmotion_;
    currentIntensity_ = targetIntensity_;
    sourceEmotion_ = targetEmotion_;
  } else {
    currentIntensity_ = lerp(currentIntensity_, targetIntensity_, 0.12f);
  }

  const auto &emotion = emotionById(activeEmotion_);
  if (nowMs - lastBlinkMs_ > emotion.animation.blinkIntervalMs) {
    lastBlinkMs_ = nowMs;
  }

  lv_obj_invalidate(canvas_);
}

void FaceEngine::drawEvent(lv_event_t *event) {
  auto *self = static_cast<FaceEngine *>(lv_event_get_user_data(event));
  auto *layer = lv_event_get_layer(event);
  self->render(layer);
}

void FaceEngine::render(lv_layer_t *layer) {
  const uint32_t nowMs = millis();
  const float progress = easeInOut(normalizedTransitionProgress(nowMs));
  const auto state = blendedState(progress);
  const auto &emotion = emotionById(targetEmotion_);
  const float bob = std::sin(nowMs / 1000.0f * emotion.animation.breathing) * emotion.animation.bobAmplitude;

  lv_draw_arc_dsc_t outline;
  lv_draw_arc_dsc_init(&outline);
  outline.color = emotion.accentColor;
  outline.width = 8;
  outline.opa = LV_OPA_60;
  lv_area_t arcArea{kCenter - kFaceRadius, kCenter - kFaceRadius, kCenter + kFaceRadius, kCenter + kFaceRadius};
  lv_draw_arc(layer, &outline, &arcArea, 0, 360, 0, 0);

  lv_draw_rect_dsc_t faceFill;
  lv_draw_rect_dsc_init(&faceFill);
  faceFill.bg_color = emotion.faceColor;
  faceFill.bg_opa = LV_OPA_COVER;
  faceFill.radius = LV_RADIUS_CIRCLE;
  faceFill.border_width = 0;
  lv_area_t faceArea{16, 16, kScreenSize - 16, kScreenSize - 16};
  lv_draw_rect(layer, &faceFill, &faceArea);

  const float blinkPhase = static_cast<float>(nowMs - lastBlinkMs_) / emotion.animation.blinkDurationMs;
  const float blinkScale = blinkPhase < 1.0f ? std::abs(1.0f - blinkPhase * 2.0f) : 1.0f;
  const float winkBlend = forceWink_ || emotion.id == EmotionId::Wink ? progress : 0.0f;
  const float leftOpen = state.eyeOpenness * blinkScale * (1.0f - winkBlend * 0.82f);
  const float rightOpen = state.eyeOpenness * blinkScale;

  auto drawEye = [&](bool left, float openness) {
    const auto center = eyeCenter(state, left);
    const int eyeW = static_cast<int>(state.eyeWidth);
    const int eyeH = static_cast<int>(state.eyeHeight * max(openness, 0.12f));
    lv_draw_rect_dsc_t eyeDsc;
    lv_draw_rect_dsc_init(&eyeDsc);
    eyeDsc.bg_color = emotion.featureColor;
    eyeDsc.radius = LV_RADIUS_CIRCLE;
    eyeDsc.bg_opa = LV_OPA_COVER;
    lv_area_t eyeArea{center.x - eyeW / 2, center.y - eyeH / 2 + static_cast<int>(bob), center.x + eyeW / 2, center.y + eyeH / 2 + static_cast<int>(bob)};
    lv_draw_rect(layer, &eyeDsc, &eyeArea);

    if (emotion.id != EmotionId::Love) {
      const int pupilR = static_cast<int>((eyeH * 0.5f) * state.pupilScale + 6);
      lv_draw_arc_dsc_t pupil;
      lv_draw_arc_dsc_init(&pupil);
      pupil.color = emotion.faceColor;
      pupil.width = pupilR * 2;
      pupil.rounded = 1;
      lv_area_t pupilArea{center.x - pupilR, center.y - pupilR + static_cast<int>(bob), center.x + pupilR, center.y + pupilR + static_cast<int>(bob)};
      lv_draw_arc(layer, &pupil, &pupilArea, 0, 360, 0, 0);
    } else {
      lv_draw_line_dsc_t line;
      lv_draw_line_dsc_init(&line);
      line.color = emotion.accentColor;
      line.width = 5;
      const int offset = 12;
      lv_point_precise_t points[4] = {
          {(float)center.x, (float)center.y + 8 + bob}, {(float)center.x - offset, (float)center.y - offset + bob},
          {(float)center.x, (float)center.y + 8 + bob}, {(float)center.x + offset, (float)center.y - offset + bob},
      };
      lv_draw_line(layer, &line, &points[0], &points[1]);
      lv_draw_line(layer, &line, &points[2], &points[3]);
    }
  };

  drawEye(true, leftOpen);
  drawEye(false, rightOpen);

  auto drawBrow = [&](bool left) {
    const auto center = eyeCenter(state, left);
    const float sign = left ? -1.0f : 1.0f;
    const auto p1 = rotateOffset(-48, -46 + state.browOffsetY, sign * state.browInnerTilt);
    const auto p2 = rotateOffset(48, -48 + state.browOffsetY, sign * state.browOuterTilt);
    lv_point_precise_t linePoints[2] = {
        {(float)(center.x + p1.x), (float)(center.y + p1.y + bob)},
        {(float)(center.x + p2.x), (float)(center.y + p2.y + bob)},
    };
    lv_draw_line_dsc_t brow;
    lv_draw_line_dsc_init(&brow);
    brow.color = emotion.featureColor;
    brow.width = static_cast<int>(state.browThickness);
    brow.round_end = 1;
    brow.round_start = 1;
    lv_draw_line(layer, &brow, &linePoints[0], &linePoints[1]);
  };

  drawBrow(true);
  drawBrow(false);

  lv_draw_line_dsc_t mouth;
  lv_draw_line_dsc_init(&mouth);
  mouth.color = emotion.featureColor;
  mouth.width = 12;
  mouth.round_end = 1;
  mouth.round_start = 1;

  lv_point_precise_t mouthPoints[3] = {
      {(float)(kCenter - state.mouthWidth / 2), (float)(kCenter + state.mouthYOffset + bob)},
      {(float)(kCenter), (float)(kCenter + state.mouthYOffset + bob + state.mouthCurve * 38 - state.mouthOpen * 18)},
      {(float)(kCenter + state.mouthWidth / 2), (float)(kCenter + state.mouthYOffset + bob)},
  };
  lv_draw_line(layer, &mouth, &mouthPoints[0], &mouthPoints[1]);
  lv_draw_line(layer, &mouth, &mouthPoints[1], &mouthPoints[2]);

  if (state.mouthOpen > 0.2f) {
    lv_draw_arc_dsc_t inner;
    lv_draw_arc_dsc_init(&inner);
    inner.color = emotion.accentColor;
    inner.width = max(6, static_cast<int>(state.mouthHeight * state.mouthOpen));
    inner.opa = LV_OPA_70;
    lv_area_t mouthArea{kCenter - static_cast<int>(state.mouthWidth / 2.4f),
                        kCenter + static_cast<int>(state.mouthYOffset - 10 + bob),
                        kCenter + static_cast<int>(state.mouthWidth / 2.4f),
                        kCenter + static_cast<int>(state.mouthYOffset + state.mouthHeight + bob)};
    lv_draw_arc(layer, &inner, &mouthArea, 10, 170, 0, 0);
  }
}

}  // namespace faceui
