#include <Arduino.h>
#include <TFT_eSPI.h>

TFT_eSPI tft;
const char *kEmotions[] = {"neutral", "happy", "sad", "angry", "surprised", "excited", "sleepy", "confused", "love", "wink", "thinking"};
int indexEmotion = 0;
unsigned long lastSwap = 0;

void drawFace(uint16_t accent, uint16_t feature, float smile, bool bigEyes) {
  tft.fillScreen(TFT_BLACK);
  tft.drawCircle(230, 230, 214, accent);
  tft.fillCircle(230, 230, 206, TFT_NAVY);
  int eyeH = bigEyes ? 52 : 24;
  tft.fillRoundRect(130, 150, 70, eyeH, 20, feature);
  tft.fillRoundRect(260, 150, 70, eyeH, 20, feature);
  tft.fillCircle(165, 150 + eyeH / 2, 10, TFT_NAVY);
  tft.fillCircle(295, 150 + eyeH / 2, 10, TFT_NAVY);
  tft.drawLine(118, 118, 206, 106, feature);
  tft.drawLine(252, 106, 342, 118, feature);
  const int midY = 302 + static_cast<int>(smile * 40);
  tft.drawLine(155, 302, 230, midY, feature);
  tft.drawLine(230, midY, 305, 302, feature);
}

void setup() {
  Serial.begin(115200);
  tft.init();
  tft.setRotation(0);
}

void loop() {
  if (millis() - lastSwap > 1800) {
    const char *emotion = kEmotions[indexEmotion];
    Serial.println(emotion);
    if (strcmp(emotion, "happy") == 0) drawFace(TFT_YELLOW, TFT_WHITE, 0.8f, false);
    else if (strcmp(emotion, "sad") == 0) drawFace(TFT_SKYBLUE, TFT_WHITE, -0.8f, false);
    else if (strcmp(emotion, "angry") == 0) drawFace(TFT_RED, TFT_WHITE, -0.1f, false);
    else if (strcmp(emotion, "surprised") == 0) drawFace(TFT_MAGENTA, TFT_WHITE, 0.0f, true);
    else if (strcmp(emotion, "excited") == 0) drawFace(TFT_GREEN, TFT_WHITE, 0.5f, true);
    else if (strcmp(emotion, "sleepy") == 0) drawFace(TFT_BLUE, TFT_WHITE, -0.05f, false);
    else if (strcmp(emotion, "confused") == 0) drawFace(TFT_ORANGE, TFT_WHITE, 0.2f, false);
    else if (strcmp(emotion, "love") == 0) drawFace(TFT_PINK, TFT_WHITE, 0.5f, true);
    else if (strcmp(emotion, "wink") == 0) drawFace(TFT_MAGENTA, TFT_WHITE, 0.4f, false);
    else if (strcmp(emotion, "thinking") == 0) drawFace(TFT_CYAN, TFT_WHITE, -0.1f, false);
    else drawFace(TFT_CYAN, TFT_WHITE, 0.05f, false);
    indexEmotion = (indexEmotion + 1) % (sizeof(kEmotions) / sizeof(kEmotions[0]));
    lastSwap = millis();
  }
}
