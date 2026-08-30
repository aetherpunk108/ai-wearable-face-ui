# ESP32 Firmware

Production-oriented firmware for a 460px circular GC9A01 display powered by an ESP32 WROOM/WROVER.

## Highlights
- LVGL v9 rendering pipeline tuned for 60 FPS partial updates.
- Emotion state machine with smooth interpolation between 11 emotions.
- WiFi command intake over local HTTP and upstream WebSocket sync.
- BLE GATT server for direct mobile or kiosk control.

## Build
1. Install PlatformIO.
2. Adjust TFT pins in `platformio.ini` to match your board.
3. Replace the placeholder upstream host in `src/main.cpp`.
4. Build and flash:
   ```bash
   pio run -d esp32-firmware
   pio run -d esp32-firmware -t upload
   ```

## Command payload
Both HTTP and BLE accept:
```json
{"emotion":"happy","intensity":0.9}
```

## Notes
- For WiFi credentials, set them in code or wire them to NVS/preferences before production deployment.
- `TFT_eSPI` uses compile-time setup from `platformio.ini`; adapt pins, SPI speed, and backlight GPIO as needed.
