/**
 * @file  websocket_client.c
 * @brief Thin wrapper around the ESP-IDF WebSocket client.
 *
 * Connects to a server, forwards received text frames to the registered
 * callback, and handles automatic reconnection.
 */

#include "websocket_client.h"
#include "esp_log.h"
#include "esp_websocket_client.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include <string.h>

#define WS_RECONNECT_INTERVAL_MS 5000
#define WS_BUFFER_SIZE           4096

static const char *TAG = "ws_client";

static esp_websocket_client_handle_t s_client   = NULL;
static ws_message_cb_t               s_callback = NULL;
static volatile bool                 s_connected = false;

/* ── ESP-IDF event handler ──────────────────────────────────────────────── */

static void ws_event_handler(void *arg,
                              esp_event_base_t event_base,
                              int32_t event_id,
                              void *event_data)
{
    esp_websocket_event_data_t *data = (esp_websocket_event_data_t *)event_data;

    switch ((esp_websocket_event_id_t)event_id) {
    case WEBSOCKET_EVENT_CONNECTED:
        ESP_LOGI(TAG, "Connected to server");
        s_connected = true;
        break;

    case WEBSOCKET_EVENT_DISCONNECTED:
        ESP_LOGW(TAG, "Disconnected from server");
        s_connected = false;
        break;

    case WEBSOCKET_EVENT_DATA:
        if (data->op_code == 0x01 /* TEXT_FRAME */ && s_callback && data->data_len > 0) {
            /* data->data_ptr is not always null-terminated, copy safely */
            char *buf = malloc(data->data_len + 1);
            if (buf) {
                memcpy(buf, data->data_ptr, data->data_len);
                buf[data->data_len] = '\0';
                s_callback(buf, (size_t)data->data_len);
                free(buf);
            }
        }
        break;

    case WEBSOCKET_EVENT_ERROR:
        ESP_LOGE(TAG, "WebSocket error");
        s_connected = false;
        break;

    default:
        break;
    }
}

/* ── Public API ─────────────────────────────────────────────────────────── */

esp_err_t ws_client_init(const char *server_url, ws_message_cb_t cb)
{
    if (!server_url || !cb) {
        return ESP_ERR_INVALID_ARG;
    }

    s_callback  = cb;
    s_connected = false;

    esp_websocket_client_config_t cfg = {
        .uri             = server_url,
        .buffer_size     = WS_BUFFER_SIZE,
        .reconnect_timeout_ms = WS_RECONNECT_INTERVAL_MS,
    };

    s_client = esp_websocket_client_init(&cfg);
    if (!s_client) {
        ESP_LOGE(TAG, "Failed to init WebSocket client");
        return ESP_FAIL;
    }

    esp_websocket_register_events(s_client, WEBSOCKET_EVENT_ANY,
                                   ws_event_handler, NULL);

    esp_err_t err = esp_websocket_client_start(s_client);
    if (err != ESP_OK) {
        ESP_LOGE(TAG, "Failed to start WebSocket client: %s", esp_err_to_name(err));
        esp_websocket_client_destroy(s_client);
        s_client = NULL;
    }
    return err;
}

esp_err_t ws_client_send(const char *data)
{
    if (!s_client || !s_connected || !data) {
        return ESP_ERR_INVALID_STATE;
    }
    int len = strlen(data);
    int ret = esp_websocket_client_send_text(s_client, data, len, pdMS_TO_TICKS(3000));
    return ret >= 0 ? ESP_OK : ESP_FAIL;
}

void ws_client_deinit(void)
{
    if (s_client) {
        esp_websocket_client_stop(s_client);
        esp_websocket_client_destroy(s_client);
        s_client    = NULL;
        s_connected = false;
    }
}

bool ws_client_connected(void)
{
    return s_connected;
}
