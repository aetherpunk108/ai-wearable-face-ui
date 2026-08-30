# ESP32 Setup Guide

## Hardware
- ESP32 WROOM or WROVER dev board
- 460px circular GC9A01 TFT
- Stable 5V power input with 3.3V logic
- Optional BLE client (phone/tablet) for direct control

## Wiring baseline
| TFT pin | ESP32 pin |
| --- | --- |
| MOSI | GPIO23 |
| SCLK | GPIO18 |
| CS | GPIO5 |
| DC | GPIO2 |
| RST | GPIO4 |
| BL | GPIO15 |

Update `platformio.ini` if your carrier board uses different routing.

## Flash flow
1. Install PlatformIO Core or VS Code extension.
2. From the repository root run:
   ```bash
   pio run -d esp32-firmware
   pio run -d esp32-firmware -t upload
   pio device monitor -d esp32-firmware
   ```
3. Watch the serial log for the assigned IP address.

## Local control
- HTTP: `POST http://<device-ip>:8080/emotion`
- BLE: write JSON to the custom emotion characteristic
- WebSocket upstream: point `wifiHandler.configureUpstream(...)` at the FastAPI server
