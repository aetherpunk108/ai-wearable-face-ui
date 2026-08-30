#pragma once
#ifdef __cplusplus
extern "C" {
#endif

#include "esp_err.h"
#include <stdbool.h>
#include <stdint.h>

/** Device configuration stored in NVS flash. */
typedef struct {
    char device_id[32];     /**< Unique device identifier. */
    char wifi_ssid[32];     /**< WiFi network name. */
    char wifi_password[64]; /**< WiFi password. */
    char server_url[128];   /**< WebSocket server URL. */
    uint8_t brightness;     /**< Display brightness 0-100. */
    bool auto_connect;      /**< Reconnect automatically on drop. */
} device_config_t;

/**
 * @brief  Load configuration from NVS.  If no config exists, writes defaults.
 * @param out_cfg  Pointer to destination struct.
 */
esp_err_t device_config_load(device_config_t *out_cfg);

/**
 * @brief  Persist configuration to NVS.
 * @param cfg  Configuration to save.
 */
esp_err_t device_config_save(const device_config_t *cfg);

/**
 * @brief  Populate cfg with factory defaults (does not write to NVS).
 */
void device_config_defaults(device_config_t *cfg);

#ifdef __cplusplus
}
#endif
