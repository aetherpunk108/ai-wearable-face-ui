#pragma once
#ifdef __cplusplus
extern "C" {
#endif

#include "esp_err.h"

/** Emotion identifiers matching the lvgl_kawaii_face component. */
typedef enum {
    EMOTION_NEUTRAL = 0,
    EMOTION_HAPPY,
    EMOTION_SAD,
    EMOTION_ANGRY,
    EMOTION_SURPRISED,
    EMOTION_LOVE,
    EMOTION_CONFUSED,
    EMOTION_SLEEPY,
    EMOTION_EXCITED,
    EMOTION_WINK,
    EMOTION_PLAYFUL,
    EMOTION_SCARED,
    EMOTION_BORED,
    EMOTION_PROUD,
    EMOTION_EMBARRASSED,
    EMOTION_THINKING,
    EMOTION_COUNT
} emotion_id_t;

/** Parsed emotion command from the server JSON payload. */
typedef struct {
    emotion_id_t id;
    bool         smooth;       /**< Smooth transition between states. */
    uint8_t      intensity;    /**< 0-100, controls blush/sparkle intensity. */
    uint32_t     duration_ms;  /**< Hold duration in milliseconds (0 = infinite). */
} emotion_command_t;

/**
 * @brief  Initialise the emotion handler.
 *         Must be called before emotion_handler_apply().
 */
esp_err_t emotion_handler_init(void);

/**
 * @brief  Parse a JSON string and apply the described emotion to the face.
 *
 * Expected JSON format:
 * @code
 * {
 *   "emotion":   "happy",
 *   "smooth":    true,
 *   "intensity": 85,
 *   "duration":  2000
 * }
 * @endcode
 *
 * @param json_str  Null-terminated JSON string.
 * @return ESP_OK on success, ESP_ERR_INVALID_ARG if the JSON cannot be parsed.
 */
esp_err_t emotion_handler_apply_json(const char *json_str);

/**
 * @brief  Apply a pre-parsed emotion command.
 */
esp_err_t emotion_handler_apply(const emotion_command_t *cmd);

/**
 * @brief  Return the string name for an emotion id.
 */
const char *emotion_handler_name(emotion_id_t id);

/**
 * @brief  Parse an emotion name string to an id.
 * @return EMOTION_NEUTRAL if the name is not recognised.
 */
emotion_id_t emotion_handler_from_name(const char *name);

#ifdef __cplusplus
}
#endif
