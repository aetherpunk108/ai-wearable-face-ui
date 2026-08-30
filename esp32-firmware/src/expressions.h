#pragma once

#include <Arduino.h>
#include <array>
#include <lvgl.h>

namespace faceui {

enum class EmotionId : uint8_t {
  Neutral = 0,
  Happy,
  Sad,
  Angry,
  Surprised,
  Excited,
  Sleepy,
  Confused,
  Love,
  Wink,
  Thinking,
  Count
};

struct EyeConfig {
  float width;
  float height;
  float pupilScale;
  float tilt;
  float openness;
  float spacing;
};

struct MouthConfig {
  float width;
  float height;
  float curve;
  float open;
  float yOffset;
};

struct BrowConfig {
  float offsetY;
  float innerTilt;
  float outerTilt;
  float thickness;
};

struct AnimationConfig {
  float blinkIntervalMs;
  float blinkDurationMs;
  float bobAmplitude;
  float breathing;
  float transitionMs;
};

struct EmotionDefinition {
  EmotionId id;
  const char *name;
  EyeConfig eyes;
  MouthConfig mouth;
  BrowConfig brows;
  AnimationConfig animation;
  lv_color_t faceColor;
  lv_color_t featureColor;
  lv_color_t accentColor;
};

inline constexpr size_t kEmotionCount = static_cast<size_t>(EmotionId::Count);

inline const std::array<EmotionDefinition, kEmotionCount> kEmotionDefinitions = {{
    {EmotionId::Neutral, "neutral", {72, 50, 0.36f, 0.0f, 1.0f, 120}, {130, 36, 0.05f, 0.08f, 78}, {0, 0.0f, 0.0f, 11}, {3800, 120, 2.0f, 2.5f, 260}, lv_color_hex(0x111827), lv_color_hex(0xF8FAFC), lv_color_hex(0x38BDF8)},
    {EmotionId::Happy, "happy", {76, 38, 0.28f, 0.08f, 0.78f, 124}, {142, 44, 0.62f, 0.12f, 84}, {-8, -0.18f, 0.16f, 12}, {3200, 110, 5.0f, 4.2f, 200}, lv_color_hex(0x0F172A), lv_color_hex(0xFEF3C7), lv_color_hex(0xF59E0B)},
    {EmotionId::Sad, "sad", {70, 42, 0.32f, -0.05f, 0.68f, 122}, {118, 32, -0.72f, 0.04f, 96}, {8, 0.26f, -0.22f, 11}, {4600, 150, 1.5f, 1.2f, 320}, lv_color_hex(0x0F172A), lv_color_hex(0xDBEAFE), lv_color_hex(0x60A5FA)},
    {EmotionId::Angry, "angry", {74, 30, 0.24f, 0.0f, 0.48f, 120}, {124, 32, -0.18f, 0.14f, 82}, {-18, 0.44f, -0.42f, 14}, {2800, 90, 3.0f, 0.8f, 170}, lv_color_hex(0x111827), lv_color_hex(0xFEE2E2), lv_color_hex(0xEF4444)},
    {EmotionId::Surprised, "surprised", {72, 74, 0.22f, 0.0f, 1.0f, 126}, {92, 92, 0.0f, 0.92f, 86}, {-22, -0.05f, 0.05f, 10}, {2400, 80, 6.0f, 3.0f, 150}, lv_color_hex(0x0B1120), lv_color_hex(0xF8FAFC), lv_color_hex(0xA855F7)},
    {EmotionId::Excited, "excited", {78, 44, 0.30f, 0.1f, 0.86f, 128}, {150, 52, 0.48f, 0.34f, 80}, {-10, -0.20f, 0.18f, 13}, {2200, 90, 7.0f, 5.0f, 150}, lv_color_hex(0x111827), lv_color_hex(0xDCFCE7), lv_color_hex(0x22C55E)},
    {EmotionId::Sleepy, "sleepy", {84, 22, 0.18f, -0.04f, 0.22f, 120}, {120, 26, -0.08f, 0.02f, 88}, {14, -0.08f, 0.08f, 9}, {5200, 180, 1.0f, 0.6f, 420}, lv_color_hex(0x0F172A), lv_color_hex(0xE0E7FF), lv_color_hex(0x818CF8)},
    {EmotionId::Confused, "confused", {72, 44, 0.28f, 0.0f, 0.82f, 120}, {110, 30, 0.18f, 0.1f, 90}, {-4, 0.30f, -0.34f, 10}, {3600, 120, 2.5f, 1.8f, 260}, lv_color_hex(0x111827), lv_color_hex(0xF8FAFC), lv_color_hex(0xF97316)},
    {EmotionId::Love, "love", {74, 58, 0.0f, 0.04f, 1.0f, 126}, {136, 46, 0.46f, 0.22f, 84}, {-12, -0.10f, 0.10f, 11}, {2600, 95, 4.0f, 4.6f, 180}, lv_color_hex(0x111827), lv_color_hex(0xFCE7F3), lv_color_hex(0xEC4899)},
    {EmotionId::Wink, "wink", {76, 40, 0.28f, 0.02f, 0.84f, 124}, {140, 44, 0.38f, 0.10f, 84}, {-8, -0.12f, 0.16f, 11}, {3000, 100, 4.0f, 2.8f, 160}, lv_color_hex(0x0F172A), lv_color_hex(0xFEF3C7), lv_color_hex(0xF472B6)},
    {EmotionId::Thinking, "thinking", {72, 38, 0.28f, 0.0f, 0.76f, 118}, {118, 28, -0.10f, 0.04f, 94}, {-6, 0.08f, -0.26f, 10}, {3400, 110, 2.0f, 2.0f, 240}, lv_color_hex(0x0F172A), lv_color_hex(0xE2E8F0), lv_color_hex(0x14B8A6)},
}};

inline const EmotionDefinition &emotionById(EmotionId id) {
  return kEmotionDefinitions.at(static_cast<size_t>(id));
}

inline const EmotionDefinition &emotionByName(const String &name) {
  for (const auto &emotion : kEmotionDefinitions) {
    if (name.equalsIgnoreCase(emotion.name)) {
      return emotion;
    }
  }
  return kEmotionDefinitions.front();
}

}  // namespace faceui
