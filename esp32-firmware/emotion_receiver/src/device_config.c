/**
 * @file  device_config.c
 * @brief Persistent device configuration stored in NVS flash.
 */

#include "device_config.h"
#include "esp_log.h"
#include "nvs_flash.h"
#include "nvs.h"
#include <string.h>

#define NVS_NAMESPACE "wearable"
#define KEY_DEVICE_ID "device_id"
#define KEY_SSID      "wifi_ssid"
#define KEY_PASS      "wifi_pass"
#define KEY_URL       "server_url"
#define KEY_BRIGHT    "brightness"
#define KEY_AUTO      "auto_conn"

static const char *TAG = "device_config";

void device_config_defaults(device_config_t *cfg)
{
    memset(cfg, 0, sizeof(*cfg));
    strncpy(cfg->device_id,    "esp32-wearable-01", sizeof(cfg->device_id) - 1);
    strncpy(cfg->wifi_ssid,    "MyWiFi",             sizeof(cfg->wifi_ssid) - 1);
    strncpy(cfg->wifi_password,"",                   sizeof(cfg->wifi_password) - 1);
    strncpy(cfg->server_url,   "ws://192.168.1.100:8080/ws/device",
            sizeof(cfg->server_url) - 1);
    cfg->brightness   = 80;
    cfg->auto_connect = true;
}

esp_err_t device_config_load(device_config_t *out_cfg)
{
    if (!out_cfg) {
        return ESP_ERR_INVALID_ARG;
    }

    device_config_defaults(out_cfg);  /* start with defaults */

    nvs_handle_t h;
    esp_err_t err = nvs_open(NVS_NAMESPACE, NVS_READONLY, &h);
    if (err == ESP_ERR_NVS_NOT_FOUND) {
        ESP_LOGI(TAG, "No config in NVS, using defaults");
        return device_config_save(out_cfg);  /* persist defaults */
    }
    if (err != ESP_OK) {
        return err;
    }

    size_t sz;

    sz = sizeof(out_cfg->device_id);
    nvs_get_str(h, KEY_DEVICE_ID, out_cfg->device_id, &sz);

    sz = sizeof(out_cfg->wifi_ssid);
    nvs_get_str(h, KEY_SSID, out_cfg->wifi_ssid, &sz);

    sz = sizeof(out_cfg->wifi_password);
    nvs_get_str(h, KEY_PASS, out_cfg->wifi_password, &sz);

    sz = sizeof(out_cfg->server_url);
    nvs_get_str(h, KEY_URL, out_cfg->server_url, &sz);

    nvs_get_u8(h, KEY_BRIGHT, &out_cfg->brightness);

    uint8_t auto_conn = 1;
    nvs_get_u8(h, KEY_AUTO, &auto_conn);
    out_cfg->auto_connect = (bool)auto_conn;

    nvs_close(h);
    ESP_LOGI(TAG, "Config loaded: device_id=%s ssid=%s url=%s",
             out_cfg->device_id, out_cfg->wifi_ssid, out_cfg->server_url);
    return ESP_OK;
}

esp_err_t device_config_save(const device_config_t *cfg)
{
    if (!cfg) {
        return ESP_ERR_INVALID_ARG;
    }

    nvs_handle_t h;
    esp_err_t err = nvs_open(NVS_NAMESPACE, NVS_READWRITE, &h);
    if (err != ESP_OK) {
        return err;
    }

    nvs_set_str(h, KEY_DEVICE_ID, cfg->device_id);
    nvs_set_str(h, KEY_SSID,      cfg->wifi_ssid);
    nvs_set_str(h, KEY_PASS,      cfg->wifi_password);
    nvs_set_str(h, KEY_URL,       cfg->server_url);
    nvs_set_u8 (h, KEY_BRIGHT,    cfg->brightness);
    nvs_set_u8 (h, KEY_AUTO,      (uint8_t)cfg->auto_connect);

    err = nvs_commit(h);
    nvs_close(h);
    ESP_LOGI(TAG, "Config saved");
    return err;
}
