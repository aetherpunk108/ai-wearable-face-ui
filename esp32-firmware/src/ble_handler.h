#pragma once

#include <Arduino.h>
#include <BLEDevice.h>
#include <functional>

namespace faceui {

class BleHandler {
 public:
  using EmotionCallback = std::function<void(const String &, float)>;

  explicit BleHandler(const String &deviceName = "AI-Face-UI");
  void begin();
  void setEmotionCallback(EmotionCallback callback);
  void notifyStatus(const String &emotion, float intensity);

 private:
  class EmotionCharacteristicCallbacks;

  String deviceName_;
  EmotionCallback emotionCallback_;
  BLECharacteristic *emotionCharacteristic_ = nullptr;
};

}  // namespace faceui
