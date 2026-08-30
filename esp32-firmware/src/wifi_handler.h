#pragma once

#include <Arduino.h>
#include <ArduinoJson.h>
#include <WebServer.h>
#include <WebSocketsClient.h>
#include <WiFi.h>
#include <functional>

namespace faceui {

class WifiHandler {
 public:
  using EmotionCallback = std::function<void(const String &, float)>;

  WifiHandler(const String &ssid, const String &password, uint16_t listenPort = 8080);

  void begin();
  void loop();
  void setEmotionCallback(EmotionCallback callback);
  void configureUpstream(const String &host, uint16_t port, const String &path = "/ws");
  bool isConnected() const;
  IPAddress localIP() const;

 private:
  void connect();
  void ensureConnected();
  void setupRoutes();
  void handleEmotionPost();
  void onSocketEvent(WStype_t type, uint8_t *payload, size_t length);

  String ssid_;
  String password_;
  uint16_t listenPort_;
  WebServer server_;
  WebSocketsClient socketClient_;
  EmotionCallback emotionCallback_;
  unsigned long lastConnectAttemptMs_ = 0;
  bool upstreamConfigured_ = false;
};

}  // namespace faceui
