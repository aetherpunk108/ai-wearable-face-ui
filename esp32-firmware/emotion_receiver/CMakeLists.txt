cmake_minimum_required(VERSION 3.16)

set(COMPONENT_NAME "emotion_receiver")

set(SRCS
    "src/main.c"
    "src/emotion_handler.c"
    "src/websocket_client.c"
    "src/device_config.c"
)

set(INCLUDE_DIRS "include")

idf_component_register(
    SRCS            ${SRCS}
    INCLUDE_DIRS    ${INCLUDE_DIRS}
    REQUIRES
        nvs_flash
        esp_wifi
        esp_event
        esp_netif
        esp_websocket_client
        cJSON
)
