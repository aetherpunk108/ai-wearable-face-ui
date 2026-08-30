#include "ble_handler.h"

#include <ArduinoJson.h>

namespace faceui {
namespace {
constexpr char kServiceUuid[] = "64ad8b21-6e6d-4f77-a6ab-2ea25a795f00";
constexpr char kEmotionCharacteristicUuid[] = "eb3d57e5-4387-4d44-9fb6-a62608f8294c";
}  // namespace

class BleHandler::EmotionCharacteristicCallbacks : public BLECharacteristicCallbacks {
 public:
  explicit EmotionCharacteristicCallbacks(BleHandler &owner) : owner_(owner) {}

  void onWrite(BLECharacteristic *characteristic) override {
    const std::string value = characteristic->getValue();
    StaticJsonDocument<256> doc;
    if (deserializeJson(doc, value) != DeserializationError::Ok) {
      return;
    }
    if (owner_.emotionCallback_) {
      owner_.emotionCallback_(String(doc["emotion"] | "neutral"), doc["intensity"] | 1.0f);
    }
  }

 private:
  BleHandler &owner_;
};

BleHandler::BleHandler(const String &deviceName) : deviceName_(deviceName) {}

void BleHandler::setEmotionCallback(EmotionCallback callback) {
  emotionCallback_ = std::move(callback);
}

void BleHandler::begin() {
  BLEDevice::init(deviceName_.c_str());
  auto *server = BLEDevice::createServer();
  auto *service = server->createService(kServiceUuid);

  emotionCharacteristic_ = service->createCharacteristic(
      kEmotionCharacteristicUuid,
      BLECharacteristic::PROPERTY_READ | BLECharacteristic::PROPERTY_WRITE | BLECharacteristic::PROPERTY_NOTIFY);
  emotionCharacteristic_->setValue(R"({"emotion":"neutral","intensity":1.0})");
  emotionCharacteristic_->setCallbacks(new EmotionCharacteristicCallbacks(*this));

  service->start();
  auto *advertising = BLEDevice::getAdvertising();
  advertising->addServiceUUID(kServiceUuid);
  advertising->start();
}

void BleHandler::notifyStatus(const String &emotion, float intensity) {
  if (emotionCharacteristic_ == nullptr) {
    return;
  }
  StaticJsonDocument<128> doc;
  doc["emotion"] = emotion;
  doc["intensity"] = intensity;
  String json;
  serializeJson(doc, json);
  emotionCharacteristic_->setValue(json.c_str());
  emotionCharacteristic_->notify();
}

}  // namespace faceui
