#pragma once
#ifdef __cplusplus
extern "C" {
#endif

#include "esp_err.h"

/**
 * @brief  Callback invoked on every incoming WebSocket text frame.
 * @param data   Null-terminated payload.
 * @param len    Payload length in bytes.
 */
typedef void (*ws_message_cb_t)(const char *data, size_t len);

/**
 * @brief  Initialise the WebSocket client and connect to the server.
 *
 * @param server_url  Full WebSocket URL, e.g. "ws://192.168.1.100:8080/ws/device".
 * @param cb          Message callback (called from the ws task context).
 * @return ESP_OK on success.
 */
esp_err_t ws_client_init(const char *server_url, ws_message_cb_t cb);

/**
 * @brief  Send a text frame to the server.
 *
 * @param data  Null-terminated string to send.
 * @return ESP_OK on success.
 */
esp_err_t ws_client_send(const char *data);

/**
 * @brief  Gracefully disconnect and free resources.
 */
void ws_client_deinit(void);

/**
 * @brief  Return true if the WebSocket is currently connected.
 */
bool ws_client_connected(void);

#ifdef __cplusplus
}
#endif
