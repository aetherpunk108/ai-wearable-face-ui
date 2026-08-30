/**
 * @file  emotion_handler.c
 * @brief Parses incoming JSON emotion commands and applies them to the
 *        lvgl_kawaii_face rendering component.
 *
 * Expected JSON format:
 * {
 *   "emotion":   "happy",      // Required
 *   "smooth":    true,         // Optional (default true)
 *   "intensity": 85,           // Optional 0-100 (default 50)
 *   "duration":  2000          // Optional ms (default 0 = infinite)
 * }
 */

#include "emotion_handler.h"
#include "esp_log.h"
#include <cJSON.h>
#include <string.h>

static const char *TAG = "emotion_handler";

/* ── Emotion name table ─────────────────────────────────────────────────── */

static const char *EMOTION_NAMES[EMOTION_COUNT] = {
    [EMOTION_NEUTRAL]     = "neutral",
    [EMOTION_HAPPY]       = "happy",
    [EMOTION_SAD]         = "sad",
    [EMOTION_ANGRY]       = "angry",
    [EMOTION_SURPRISED]   = "surprised",
    [EMOTION_LOVE]        = "love",
    [EMOTION_CONFUSED]    = "confused",
    [EMOTION_SLEEPY]      = "sleepy",
    [EMOTION_EXCITED]     = "excited",
    [EMOTION_WINK]        = "wink",
    [EMOTION_PLAYFUL]     = "playful",
    [EMOTION_SCARED]      = "scared",
    [EMOTION_BORED]       = "bored",
    [EMOTION_PROUD]       = "proud",
    [EMOTION_EMBARRASSED] = "embarrassed",
    [EMOTION_THINKING]    = "thinking",
};

/* ── Public API ─────────────────────────────────────────────────────────── */

esp_err_t emotion_handler_init(void)
{
    ESP_LOGI(TAG, "Emotion handler initialised (%d emotions available)", (int)EMOTION_COUNT);
    return ESP_OK;
}

emotion_id_t emotion_handler_from_name(const char *name)
{
    if (!name) {
        return EMOTION_NEUTRAL;
    }
    for (int i = 0; i < (int)EMOTION_COUNT; i++) {
        if (strcasecmp(name, EMOTION_NAMES[i]) == 0) {
            return (emotion_id_t)i;
        }
    }
    ESP_LOGW(TAG, "Unknown emotion '%s', defaulting to neutral", name);
    return EMOTION_NEUTRAL;
}

const char *emotion_handler_name(emotion_id_t id)
{
    if (id < EMOTION_COUNT) {
        return EMOTION_NAMES[id];
    }
    return "unknown";
}

esp_err_t emotion_handler_apply(const emotion_command_t *cmd)
{
    if (!cmd) {
        return ESP_ERR_INVALID_ARG;
    }

    ESP_LOGI(TAG, "Applying emotion: %s (smooth=%d intensity=%d duration=%lu ms)",
             emotion_handler_name(cmd->id),
             (int)cmd->smooth,
             (int)cmd->intensity,
             (unsigned long)cmd->duration_ms);

    /*
     * --- Integrate with lvgl_kawaii_face here ---
     *
     * Example (replace with your actual lvgl_kawaii_face API calls):
     *
     *   face_set_emotion((face_emotion_t)cmd->id);
     *
     * If your face component uses a different enum, map EMOTION_* → face_emotion_t
     * with a small switch or lookup table.
     */

    return ESP_OK;
}

esp_err_t emotion_handler_apply_json(const char *json_str)
{
    if (!json_str) {
        return ESP_ERR_INVALID_ARG;
    }

    cJSON *root = cJSON_Parse(json_str);
    if (!root) {
        ESP_LOGE(TAG, "JSON parse error: %.80s", json_str);
        return ESP_ERR_INVALID_ARG;
    }

    emotion_command_t cmd = {
        .id          = EMOTION_NEUTRAL,
        .smooth      = true,
        .intensity   = 50,
        .duration_ms = 0,
    };

    cJSON *emotion_node = cJSON_GetObjectItemCaseSensitive(root, "emotion");
    if (cJSON_IsString(emotion_node) && emotion_node->valuestring) {
        cmd.id = emotion_handler_from_name(emotion_node->valuestring);
    }

    cJSON *smooth_node = cJSON_GetObjectItemCaseSensitive(root, "smooth");
    if (cJSON_IsBool(smooth_node)) {
        cmd.smooth = cJSON_IsTrue(smooth_node);
    }

    cJSON *intensity_node = cJSON_GetObjectItemCaseSensitive(root, "intensity");
    if (cJSON_IsNumber(intensity_node)) {
        int v = (int)intensity_node->valuedouble;
        cmd.intensity = (uint8_t)(v < 0 ? 0 : v > 100 ? 100 : v);
    }

    cJSON *duration_node = cJSON_GetObjectItemCaseSensitive(root, "duration");
    if (cJSON_IsNumber(duration_node)) {
        cmd.duration_ms = (uint32_t)(duration_node->valuedouble > 0 ? duration_node->valuedouble : 0);
    }

    cJSON_Delete(root);

    return emotion_handler_apply(&cmd);
}
