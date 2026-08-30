#include "wifi_handler.h"

namespace faceui {

WifiHandler::WifiHandler(const String &ssid, const String &password, uint16_t listenPort)
    : ssid_(ssid), password_(password), listenPort_(listenPort), server_(listenPort) {}

void WifiHandler::begin() {
  WiFi.mode(WIFI_STA);
  setupRoutes();
  connect();
  server_.begin();
}

void WifiHandler::setEmotionCallback(EmotionCallback callback) {
  emotionCallback_ = std::move(callback);
}

void WifiHandler::configureUpstream(const String &host, uint16_t port, const String &path) {
  socketClient_.begin(host.c_str(), port, path.c_str());
  socketClient_.setReconnectInterval(3000);
  socketClient_.onEvent([this](WStype_t type, uint8_t *payload, size_t length) {
    onSocketEvent(type, payload, length);
  });
  upstreamConfigured_ = true;
}

bool WifiHandler::isConnected() const {
  return WiFi.status() == WL_CONNECTED;
}

IPAddress WifiHandler::localIP() const {
  return WiFi.localIP();
}

void WifiHandler::connect() {
  if (ssid_.isEmpty()) {
    Serial.println("[wifi] SSID empty, skipping connection");
    return;
  }
  if (WiFi.status() == WL_CONNECTED) {
    return;
  }
  lastConnectAttemptMs_ = millis();
  Serial.printf("[wifi] Connecting to %s\n", ssid_.c_str());
  WiFi.begin(ssid_.c_str(), password_.c_str());
}

void WifiHandler::ensureConnected() {
  if (WiFi.status() == WL_CONNECTED) {
    return;
  }
  if (millis() - lastConnectAttemptMs_ > 5000) {
    connect();
  }
}

void WifiHandler::setupRoutes() {
  server_.on("/status", HTTP_GET, [this]() {
    StaticJsonDocument<256> doc;
    doc["connected"] = isConnected();
    doc["ip"] = isConnected() ? WiFi.localIP().toString() : String("0.0.0.0");
    String json;
    serializeJson(doc, json);
    server_.send(200, "application/json", json);
  });

  server_.on("/emotion", HTTP_POST, [this]() { handleEmotionPost(); });
  server_.onNotFound([this]() {
    server_.send(404, "application/json", R"({"error":"not_found"})");
  });
}

void WifiHandler::handleEmotionPost() {
  StaticJsonDocument<256> doc;
  const auto error = deserializeJson(doc, server_.arg("plain"));
  if (error) {
    server_.send(400, "application/json", R"({"error":"invalid_json"})");
    return;
  }

  const String emotion = doc["emotion"] | "neutral";
  const float intensity = doc["intensity"] | 1.0f;
  if (emotionCallback_) {
    emotionCallback_(emotion, intensity);
  }

  server_.send(200, "application/json", R"({"ok":true})");
}

void WifiHandler::onSocketEvent(WStype_t type, uint8_t *payload, size_t length) {
  if (type != WStype_TEXT || payload == nullptr || length == 0) {
    return;
  }

  StaticJsonDocument<256> doc;
  if (deserializeJson(doc, payload, length) != DeserializationError::Ok) {
    return;
  }

  if (emotionCallback_) {
    emotionCallback_(String(doc["emotion"] | "neutral"), doc["intensity"] | 1.0f);
  }
}

void WifiHandler::loop() {
  ensureConnected();
  server_.handleClient();
  if (upstreamConfigured_) {
    socketClient_.loop();
  }
}

}  // namespace faceui
