# ESP32 Setup Guide

## Hardware Requirements

| Component | Recommended |
|-----------|-------------|
| MCU | ESP32 or ESP32-S3 |
| Display | 1.28" or 1.69" round TFT (GC9A01, ST7789) |
| Display driver | SPI, 460×460 px recommended |
| LVGL version | 9.x |
| Framework | ESP-IDF 5.x or PlatformIO |

## Wiring

```
ESP32       GC9A01 Display
GPIO 18 ──► SCK
GPIO 23 ──► SDA (MOSI)
GPIO 15 ──► CS
GPIO  2 ──► DC
GPIO  4 ──► RST
3.3V    ──► VCC, BL
GND     ──► GND
```

## Adding the emotion_receiver Component

1. Copy `esp32-firmware/emotion_receiver/` into your ESP-IDF project's
   `components/` directory.

2. Add to your `main/CMakeLists.txt`:
   ```cmake
   idf_component_register(
       SRCS "main.c"
       REQUIRES emotion_receiver lvgl_kawaii_face
   )
   ```

3. In `main.c`, call:
   ```c
   #include "emotion_handler.h"
   #include "websocket_client.h"
   #include "device_config.h"

   // After WiFi is up:
   emotion_handler_init();
   ws_client_init("ws://192.168.1.100:8080/ws/device/my-esp32",
                  on_ws_message);

   // Message callback:
   void on_ws_message(const char *data, size_t len) {
       emotion_handler_apply_json(data);
   }
   ```

4. In `emotion_handler.c`, replace the comment placeholder with your
   `lvgl_kawaii_face` API call:
   ```c
   // Map emotion_id_t → face_emotion_t used by lvgl_kawaii_face
   face_set_emotion((face_emotion_t)cmd->id);
   ```

## Configuration via NVS

Default configuration is written to NVS on first boot.
You can update it at runtime:

```c
device_config_t cfg;
device_config_load(&cfg);
strncpy(cfg.wifi_ssid,     "MyNewSSID",    sizeof(cfg.wifi_ssid));
strncpy(cfg.wifi_password, "MyNewPass",    sizeof(cfg.wifi_password));
strncpy(cfg.server_url,    "ws://192.168.1.200:8080/ws/device/watch-01",
        sizeof(cfg.server_url));
device_config_save(&cfg);
esp_restart();
```

## Partition Table

For NVS to work, your partition table needs an NVS partition (default in ESP-IDF).
No changes needed if you use the default `partitions.csv`.

## PlatformIO

```ini
# esp32-firmware/platformio.ini
[env:esp32dev]
platform    = espressif32
board       = esp32dev
framework   = espidf
monitor_speed = 115200
```

```bash
pio run -t upload
pio device monitor
```
