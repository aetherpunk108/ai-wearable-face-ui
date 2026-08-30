/**
 * @file  main.c
 * @brief AI Wearable Face - ESP32 emotion receiver main entry point.
 *
 * Boot sequence:
 *  1. Load device config from NVS (WiFi credentials, server URL, device id).
 *  2. Connect to WiFi.
 *  3. Connect to WebSocket emotion server.
 *  4. Forward incoming emotion JSON messages → emotion_handler → face UI.
 */

#include <stdio.h>
#include <string.h>
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "esp_event.h"
#include "esp_log.h"
#include "esp_wifi.h"
#include "nvs_flash.h"
#include "device_config.h"
#include "websocket_client.h"
#include "emotion_handler.h"

#define WIFI_MAXIMUM_RETRY 5

static const char *TAG       = "main";
static int         s_retry   = 0;
static bool        s_wifi_ok = false;

/* ── WiFi event handler ─────────────────────────────────────────────────── */

static void wifi_event_handler(void *arg,
                                esp_event_base_t event_base,
                                int32_t event_id,
                                void *event_data)
{
    if (event_base == WIFI_EVENT && event_id == WIFI_EVENT_STA_DISCONNECTED) {
        if (s_retry < WIFI_MAXIMUM_RETRY) {
            esp_wifi_connect();
            s_retry++;
            ESP_LOGW(TAG, "WiFi retry %d/%d", s_retry, WIFI_MAXIMUM_RETRY);
        } else {
            ESP_LOGE(TAG, "WiFi connection failed");
        }
    } else if (event_base == IP_EVENT && event_id == IP_EVENT_STA_GOT_IP) {
        ip_event_got_ip_t *ev = (ip_event_got_ip_t *)event_data;
        ESP_LOGI(TAG, "WiFi connected, IP: " IPSTR, IP2STR(&ev->ip_info.ip));
        s_retry  = 0;
        s_wifi_ok = true;
    }
}

static esp_err_t wifi_init(const char *ssid, const char *password)
{
    esp_netif_init();
    esp_event_loop_create_default();
    esp_netif_create_default_wifi_sta();

    wifi_init_config_t cfg = WIFI_INIT_CONFIG_DEFAULT();
    esp_wifi_init(&cfg);

    esp_event_handler_instance_register(WIFI_EVENT, ESP_EVENT_ANY_ID,
                                         &wifi_event_handler, NULL, NULL);
    esp_event_handler_instance_register(IP_EVENT,   IP_EVENT_STA_GOT_IP,
                                         &wifi_event_handler, NULL, NULL);

    wifi_config_t wifi_cfg = {};
    strlcpy((char *)wifi_cfg.sta.ssid,     ssid,     sizeof(wifi_cfg.sta.ssid));
    strlcpy((char *)wifi_cfg.sta.password, password, sizeof(wifi_cfg.sta.password));
    wifi_cfg.sta.threshold.authmode = WIFI_AUTH_WPA2_PSK;

    esp_wifi_set_mode(WIFI_MODE_STA);
    esp_wifi_set_config(WIFI_IF_STA, &wifi_cfg);
    return esp_wifi_start();
}

/* ── WebSocket message callback ─────────────────────────────────────────── */

static void on_ws_message(const char *data, size_t len)
{
    ESP_LOGI(TAG, "WS msg: %.128s", data);
    esp_err_t err = emotion_handler_apply_json(data);
    if (err != ESP_OK) {
        ESP_LOGW(TAG, "emotion_handler_apply_json failed: %s", esp_err_to_name(err));
    }
}

/* ── app_main ────────────────────────────────────────────────────────────── */

void app_main(void)
{
    /* NVS init */
    esp_err_t err = nvs_flash_init();
    if (err == ESP_ERR_NVS_NO_FREE_PAGES || err == ESP_ERR_NVS_NEW_VERSION_FOUND) {
        nvs_flash_erase();
        nvs_flash_init();
    }

    /* Load config */
    device_config_t cfg;
    device_config_load(&cfg);

    /* Emotion handler init */
    emotion_handler_init();

    /* WiFi connect */
    wifi_init(cfg.wifi_ssid, cfg.wifi_password);

    /* Wait for IP */
    int wait = 0;
    while (!s_wifi_ok && wait < 30) {
        vTaskDelay(pdMS_TO_TICKS(1000));
        wait++;
        ESP_LOGI(TAG, "Waiting for WiFi... (%d s)", wait);
    }
    if (!s_wifi_ok) {
        ESP_LOGE(TAG, "WiFi unavailable, running in offline mode");
    } else {
        /* Connect WebSocket */
        err = ws_client_init(cfg.server_url, on_ws_message);
        if (err != ESP_OK) {
            ESP_LOGE(TAG, "WebSocket init failed: %s", esp_err_to_name(err));
        }
    }

    /* Main loop - heartbeat and reconnect check */
    while (true) {
        vTaskDelay(pdMS_TO_TICKS(10000));
        if (s_wifi_ok && cfg.auto_connect && !ws_client_connected()) {
            ESP_LOGW(TAG, "WebSocket disconnected, reconnecting...");
            ws_client_deinit();
            ws_client_init(cfg.server_url, on_ws_message);
        }
    }
}
