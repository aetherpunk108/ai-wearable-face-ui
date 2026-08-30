#include <Arduino.h>
#include <TFT_eSPI.h>
#include <esp_heap_caps.h>
#include <lvgl.h>

#include "ble_handler.h"
#include "face_engine.h"
#include "wifi_handler.h"

using namespace faceui;

namespace {
constexpr uint16_t kDisplaySize = 460;
constexpr uint32_t kFrameIntervalMs = 1000 / 60;
constexpr size_t kDrawBufferRows = 32;
constexpr char kWifiSsid[] = "";
constexpr char kWifiPassword[] = "";
constexpr char kUpstreamHost[] = "";
constexpr uint16_t kUpstreamPort = 8000;
constexpr char kUpstreamPath[] = "/ws";

TFT_eSPI tft = TFT_eSPI();
lv_color_t *drawBufferA = nullptr;
lv_color_t *drawBufferB = nullptr;
lv_display_t *display = nullptr;
FaceEngine *faceEngine = nullptr;
WifiHandler wifiHandler(String(kWifiSsid), String(kWifiPassword));
BleHandler bleHandler;

void displayFlush(lv_display_t *disp, const lv_area_t *area, uint8_t *colorMap) {
  const uint32_t width = area->x2 - area->x1 + 1;
  const uint32_t height = area->y2 - area->y1 + 1;
  tft.startWrite();
  tft.setAddrWindow(area->x1, area->y1, width, height);
  tft.pushPixels(reinterpret_cast<uint16_t *>(colorMap), width * height, true);
  tft.endWrite();
  lv_display_flush_ready(disp);
}

void tickTask(void *) {
  while (true) {
    lv_tick_inc(5);
    vTaskDelay(pdMS_TO_TICKS(5));
  }
}

void applyEmotion(const String &emotion, float intensity) {
  if (faceEngine != nullptr) {
    faceEngine->setEmotion(emotion, intensity);
    bleHandler.notifyStatus(emotion, intensity);
    Serial.printf("[emotion] %s (%.2f)\n", emotion.c_str(), intensity);
  }
}
}  // namespace

void setup() {
  Serial.begin(115200);
  pinMode(TFT_BL, OUTPUT);
  digitalWrite(TFT_BL, HIGH);

  tft.init();
  tft.setRotation(0);
  tft.fillScreen(TFT_BLACK);

  lv_init();
  drawBufferA = static_cast<lv_color_t *>(heap_caps_malloc(kDisplaySize * kDrawBufferRows * sizeof(lv_color_t), MALLOC_CAP_DMA));
  drawBufferB = static_cast<lv_color_t *>(heap_caps_malloc(kDisplaySize * kDrawBufferRows * sizeof(lv_color_t), MALLOC_CAP_DMA));
  display = lv_display_create(kDisplaySize, kDisplaySize);
  lv_display_set_flush_cb(display, displayFlush);
  lv_display_set_buffers(display, drawBufferA, drawBufferB, kDisplaySize * kDrawBufferRows * sizeof(lv_color_t), LV_DISPLAY_RENDER_MODE_PARTIAL);
  lv_display_set_default(display);

  xTaskCreatePinnedToCore(tickTask, "lv_tick", 4096, nullptr, 1, nullptr, 1);

  auto *screen = lv_screen_active();
  lv_obj_set_style_bg_color(screen, lv_color_hex(0x020617), LV_PART_MAIN);
  lv_obj_set_style_bg_opa(screen, LV_OPA_COVER, LV_PART_MAIN);

  static FaceEngine engine(screen);
  faceEngine = &engine;
  faceEngine->begin();

  wifiHandler.setEmotionCallback(applyEmotion);
  wifiHandler.begin();
  if (strlen(kUpstreamHost) > 0) {
    wifiHandler.configureUpstream(kUpstreamHost, kUpstreamPort, kUpstreamPath);
  }

  bleHandler.setEmotionCallback(applyEmotion);
  bleHandler.begin();

  applyEmotion("neutral", 1.0f);
}

void loop() {
  static uint32_t lastFrame = 0;
  wifiHandler.loop();

  const uint32_t now = millis();
  if (now - lastFrame >= kFrameIntervalMs) {
    faceEngine->update(now);
    lv_timer_handler();
    lastFrame = now;
  }

  delay(1);
}
