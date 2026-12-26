/* Standalone minimal Libretro-to-WebAssembly host shim for Infinite 8-Bit.
 * Zero RetroArch dependency: exports framebuffer RGBA8888, float32 stereo audio,
 * keyboard/joystick state, disk swap, and save-state serialization directly to JS.
 */
#include "libretro_min.h"
#include <emscripten.h>
#include <stdarg.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAX_OPTIONS 256
#define MAX_AUDIO_FRAMES 8192
#define MAX_KEYCODE 512

typedef struct {
    char key[96];
    char val[128];
} CoreOption;

static CoreOption g_options[MAX_OPTIONS];
static int g_option_count = 0;
static bool g_options_dirty = false;

/* Provided for cores (such as vice-libretro) that call retro_sleep without full libretro-common. */
void retro_sleep(unsigned msec) { (void)msec; }

static void set_default_option(const char *key, const char *val) {
    if (!key || !val) return;
    for (int i = 0; i < g_option_count; i++) {
        if (strcmp(g_options[i].key, key) == 0) return; /* Preserve explicit host_set_option override */
    }
    if (g_option_count < MAX_OPTIONS) {
        snprintf(g_options[g_option_count].key, sizeof(g_options[g_option_count].key), "%s", key);
        snprintf(g_options[g_option_count].val, sizeof(g_options[g_option_count].val), "%s", val);
        g_option_count++;
    }
}

static void register_variables(const struct retro_variable *vars) {
    if (!vars) return;
    for (; vars->key && vars->value; vars++) {
        const char *semi = strchr(vars->value, ';');
        if (!semi) continue;
        semi++;
        while (*semi == ' ' || *semi == '\t') semi++;
        const char *pipe = strchr(semi, '|');
        size_t len = pipe ? (size_t)(pipe - semi) : strlen(semi);
        if (len >= 127) len = 127;
        char defval[128];
        memcpy(defval, semi, len);
        defval[len] = '\0';
        set_default_option(vars->key, defval);
    }
}

static char g_system_dir[256] = "/system";
static char g_save_dir[256] = "/saves";

static unsigned g_pixel_format = RETRO_PIXEL_FORMAT_0RGB1555;
static uint8_t *g_video_rgba = NULL;
static unsigned g_video_w = 0;
static unsigned g_video_h = 0;
static size_t g_video_cap = 0;

static float g_audio_buf[MAX_AUDIO_FRAMES * 2];
static size_t g_audio_frames = 0;
static double g_fps = 50.0;
static double g_sample_rate = 44100.0;

static uint16_t g_joy_mask[4] = {0};
static int16_t g_analog_x[4] = {0};
static int16_t g_analog_y[4] = {0};
static uint8_t g_key_state[MAX_KEYCODE] = {0};

static retro_keyboard_event_t g_kb_cb = NULL;
static struct retro_disk_control_callback g_disk_cb = {0};
static struct retro_disk_control_ext_callback g_disk_ext_cb = {0};
static bool g_has_disk_cb = false;
static bool g_has_disk_ext_cb = false;
static bool g_loaded = false;
static bool g_support_no_game = false;
static bool g_fastforward = false;

static void host_log(enum retro_log_level level, const char *fmt, ...) {
    if (level < RETRO_LOG_WARN) return;
    va_list args;
    va_start(args, fmt);
    vfprintf(stderr, fmt, args);
    va_end(args);
}

static const char *find_option(const char *key) {
    if (!key) return NULL;
    for (int i = 0; i < g_option_count; i++) {
        if (strcmp(g_options[i].key, key) == 0) return g_options[i].val;
    }
    return NULL;
}

static bool env_cb(unsigned cmd, void *data) {
    switch (cmd) {
        case RETRO_ENVIRONMENT_GET_SYSTEM_DIRECTORY:
            *(const char **)data = g_system_dir;
            return true;
        case RETRO_ENVIRONMENT_GET_SAVE_DIRECTORY:
            *(const char **)data = g_save_dir;
            return true;
        case RETRO_ENVIRONMENT_GET_CAN_DUPE:
            *(bool *)data = true;
            return true;
        case RETRO_ENVIRONMENT_GET_OVERSCAN:
            *(bool *)data = true;
            return true;
        case RETRO_ENVIRONMENT_SET_PIXEL_FORMAT:
            g_pixel_format = *(unsigned *)data;
            return true;
        case RETRO_ENVIRONMENT_SET_SUPPORT_NO_GAME:
            g_support_no_game = *(bool *)data;
            return true;
        case RETRO_ENVIRONMENT_SET_KEYBOARD_CALLBACK:
            if (data) g_kb_cb = ((struct retro_keyboard_callback *)data)->callback;
            return true;
        case RETRO_ENVIRONMENT_SET_DISK_CONTROL_INTERFACE:
            if (data) {
                g_disk_cb = *(struct retro_disk_control_callback *)data;
                g_has_disk_cb = true;
            }
            return true;
        case RETRO_ENVIRONMENT_SET_DISK_CONTROL_EXT_INTERFACE:
            if (data) {
                g_disk_ext_cb = *(struct retro_disk_control_ext_callback *)data;
                g_has_disk_ext_cb = true;
            }
            return true;
        case RETRO_ENVIRONMENT_GET_LOG_INTERFACE:
            if (data) ((struct retro_log_callback *)data)->log = host_log;
            return true;
        case RETRO_ENVIRONMENT_GET_VARIABLE: {
            struct retro_variable *var = (struct retro_variable *)data;
            if (!var || !var->key) return false;
            var->value = find_option(var->key);
            return var->value != NULL;
        }
        case RETRO_ENVIRONMENT_GET_VARIABLE_UPDATE:
            *(bool *)data = g_options_dirty;
            g_options_dirty = false;
            return true;
        case RETRO_ENVIRONMENT_GET_CORE_OPTIONS_VERSION:
            *(unsigned *)data = 0;
            return true;
        case RETRO_ENVIRONMENT_GET_MESSAGE_INTERFACE_VERSION:
            *(unsigned *)data = 0;
            return true;
        case RETRO_ENVIRONMENT_SET_SYSTEM_AV_INFO: {
            const struct retro_system_av_info *av = (const struct retro_system_av_info *)data;
            if (av) {
                if (av->timing.fps > 1.0) g_fps = av->timing.fps;
                if (av->timing.sample_rate > 1000.0) g_sample_rate = av->timing.sample_rate;
            }
            return true;
        }
        case RETRO_ENVIRONMENT_SET_VARIABLES:
            register_variables((const struct retro_variable *)data);
            return true;
        case RETRO_ENVIRONMENT_SET_CORE_OPTIONS:
        case RETRO_ENVIRONMENT_SET_CORE_OPTIONS_INTL:
        case RETRO_ENVIRONMENT_SET_CORE_OPTIONS_DISPLAY:
        case RETRO_ENVIRONMENT_SET_CORE_OPTIONS_V2:
        case RETRO_ENVIRONMENT_SET_CORE_OPTIONS_V2_INTL:
        case RETRO_ENVIRONMENT_SET_INPUT_DESCRIPTORS:
        case RETRO_ENVIRONMENT_SET_CONTROLLER_INFO:
        case RETRO_ENVIRONMENT_SET_GEOMETRY:
        case RETRO_ENVIRONMENT_SET_PERFORMANCE_LEVEL:
        case RETRO_ENVIRONMENT_SET_MESSAGE:
        case RETRO_ENVIRONMENT_SET_ROTATION:
            return true;
        case RETRO_ENVIRONMENT_GET_FASTFORWARDING:
            if (data) *(bool *)data = g_fastforward;
            return true;
        case RETRO_ENVIRONMENT_SET_FASTFORWARDING_OVERRIDE:
            if (data) {
                const struct retro_fastforwarding_override *ff =
                    (const struct retro_fastforwarding_override *)data;
                g_fastforward = ff->fastforward;
            }
            return true;
        case RETRO_ENVIRONMENT_GET_INPUT_BITMASKS:
            return true;
        default:
            return false;
    }
}

static void video_cb(const void *data, unsigned width, unsigned height, size_t pitch) {
    if (!data || width == 0 || height == 0) return;
    size_t needed = (size_t)width * (size_t)height * 4;
    if (needed > g_video_cap) {
        uint8_t *next = (uint8_t *)realloc(g_video_rgba, needed);
        if (!next) return;
        g_video_rgba = next;
        g_video_cap = needed;
    }
    g_video_w = width;
    g_video_h = height;

    const uint8_t *src = (const uint8_t *)data;
    uint8_t *dst = g_video_rgba;
    if (g_pixel_format == RETRO_PIXEL_FORMAT_XRGB8888) {
        for (unsigned y = 0; y < height; y++) {
            const uint32_t *row = (const uint32_t *)(src + y * pitch);
            for (unsigned x = 0; x < width; x++) {
                uint32_t p = row[x];
                *dst++ = (uint8_t)((p >> 16) & 0xff);
                *dst++ = (uint8_t)((p >> 8) & 0xff);
                *dst++ = (uint8_t)(p & 0xff);
                *dst++ = 255;
            }
        }
    } else if (g_pixel_format == RETRO_PIXEL_FORMAT_RGB565) {
        for (unsigned y = 0; y < height; y++) {
            const uint16_t *row = (const uint16_t *)(src + y * pitch);
            for (unsigned x = 0; x < width; x++) {
                uint16_t p = row[x];
                uint8_t r = (uint8_t)((p >> 11) & 0x1f);
                uint8_t g = (uint8_t)((p >> 5) & 0x3f);
                uint8_t b = (uint8_t)(p & 0x1f);
                *dst++ = (uint8_t)((r << 3) | (r >> 2));
                *dst++ = (uint8_t)((g << 2) | (g >> 4));
                *dst++ = (uint8_t)((b << 3) | (b >> 2));
                *dst++ = 255;
            }
        }
    } else {
        for (unsigned y = 0; y < height; y++) {
            const uint16_t *row = (const uint16_t *)(src + y * pitch);
            for (unsigned x = 0; x < width; x++) {
                uint16_t p = row[x];
                uint8_t r = (uint8_t)((p >> 10) & 0x1f);
                uint8_t g = (uint8_t)((p >> 5) & 0x1f);
                uint8_t b = (uint8_t)(p & 0x1f);
                *dst++ = (uint8_t)((r << 3) | (r >> 2));
                *dst++ = (uint8_t)((g << 3) | (g >> 2));
                *dst++ = (uint8_t)((b << 3) | (b >> 2));
                *dst++ = 255;
            }
        }
    }
}

static void audio_sample_cb(int16_t left, int16_t right) {
    if (g_audio_frames < MAX_AUDIO_FRAMES) {
        g_audio_buf[g_audio_frames * 2] = left / 32768.0f;
        g_audio_buf[g_audio_frames * 2 + 1] = right / 32768.0f;
        g_audio_frames++;
    }
}

static size_t audio_batch_cb(const int16_t *data, size_t frames) {
    size_t avail = MAX_AUDIO_FRAMES - g_audio_frames;
    size_t take = frames < avail ? frames : avail;
    for (size_t i = 0; i < take; i++) {
        g_audio_buf[(g_audio_frames + i) * 2] = data[i * 2] / 32768.0f;
        g_audio_buf[(g_audio_frames + i) * 2 + 1] = data[i * 2 + 1] / 32768.0f;
    }
    g_audio_frames += take;
    return frames;
}

static void input_poll_cb(void) {}

static int16_t input_state_cb(unsigned port, unsigned device, unsigned index, unsigned id) {
    device &= 0xff;
    if (device == RETRO_DEVICE_KEYBOARD) {
        return (id < MAX_KEYCODE && g_key_state[id]) ? 1 : 0;
    }
    if (port >= 4) return 0;
    if (device == RETRO_DEVICE_JOYPAD) {
        if (id == 256) return (int16_t)g_joy_mask[port];
        return (id < 16 && (g_joy_mask[port] & (1u << id))) ? 1 : 0;
    }
    if (device == RETRO_DEVICE_ANALOG && index == RETRO_DEVICE_INDEX_ANALOG_LEFT) {
        return id == RETRO_DEVICE_ID_ANALOG_X ? g_analog_x[port] : g_analog_y[port];
    }
    return 0;
}

EMSCRIPTEN_KEEPALIVE
void host_set_option(const char *key, const char *val) {
    if (!key || !val) return;
    for (int i = 0; i < g_option_count; i++) {
        if (strcmp(g_options[i].key, key) == 0) {
            snprintf(g_options[i].val, sizeof(g_options[i].val), "%s", val);
            g_options_dirty = true;
            return;
        }
    }
    if (g_option_count < MAX_OPTIONS) {
        snprintf(g_options[g_option_count].key, sizeof(g_options[g_option_count].key), "%s", key);
        snprintf(g_options[g_option_count].val, sizeof(g_options[g_option_count].val), "%s", val);
        g_option_count++;
        g_options_dirty = true;
    }
}

EMSCRIPTEN_KEEPALIVE
int host_init(const char *system_dir, const char *save_dir) {
    if (system_dir && *system_dir) snprintf(g_system_dir, sizeof(g_system_dir), "%s", system_dir);
    if (save_dir && *save_dir) snprintf(g_save_dir, sizeof(g_save_dir), "%s", save_dir);
    retro_set_environment(env_cb);
    retro_set_video_refresh(video_cb);
    retro_set_audio_sample(audio_sample_cb);
    retro_set_audio_sample_batch(audio_batch_cb);
    retro_set_input_poll(input_poll_cb);
    retro_set_input_state(input_state_cb);
    retro_init();
    return 1;
}

EMSCRIPTEN_KEEPALIVE
int host_load_game(const char *path) {
    if (g_loaded) {
        retro_unload_game();
        g_loaded = false;
    }
    g_fastforward = false;
    struct retro_system_info sys_info = {0};
    retro_get_system_info(&sys_info);

    bool ok = false;
    if (!path || !*path) {
        ok = retro_load_game(NULL);
    } else {
        struct retro_game_info info = {0};
        info.path = path;
        uint8_t *file_buf = NULL;
        if (!sys_info.need_fullpath) {
            FILE *fp = fopen(path, "rb");
            if (!fp) return 0;
            fseek(fp, 0, SEEK_END);
            long sz = ftell(fp);
            fseek(fp, 0, SEEK_SET);
            if (sz > 0) {
                file_buf = (uint8_t *)malloc((size_t)sz);
                if (file_buf && fread(file_buf, 1, (size_t)sz, fp) == (size_t)sz) {
                    info.data = file_buf;
                    info.size = (size_t)sz;
                }
            }
            fclose(fp);
        }
        ok = retro_load_game(&info);
        free(file_buf);
    }
    if (ok) {
        g_loaded = true;
        struct retro_system_av_info av = {0};
        retro_get_system_av_info(&av);
        if (av.timing.fps > 1.0) g_fps = av.timing.fps;
        if (av.timing.sample_rate > 1000.0) g_sample_rate = av.timing.sample_rate;
        retro_set_controller_port_device(0, RETRO_DEVICE_JOYPAD);
        if (sys_info.library_name && strcmp(sys_info.library_name, "EightyOne") == 0) {
            retro_set_controller_port_device(1, RETRO_DEVICE_KEYBOARD);
        } else {
            retro_set_controller_port_device(1, RETRO_DEVICE_JOYPAD);
        }
    }
    return ok ? 1 : 0;
}

EMSCRIPTEN_KEEPALIVE
int host_swap_disk(const char *path) {
    if (!path || !*path) return 0;
    struct retro_game_info info = {0};
    info.path = path;
    if (g_has_disk_ext_cb && g_disk_ext_cb.replace_image_index) {
        g_disk_ext_cb.set_eject_state(true);
        unsigned idx = g_disk_ext_cb.get_image_index ? g_disk_ext_cb.get_image_index() : 0;
        bool ok = g_disk_ext_cb.replace_image_index(idx, &info);
        g_disk_ext_cb.set_eject_state(false);
        return ok ? 1 : 0;
    }
    if (g_has_disk_cb && g_disk_cb.replace_image_index) {
        g_disk_cb.set_eject_state(true);
        unsigned idx = g_disk_cb.get_image_index ? g_disk_cb.get_image_index() : 0;
        bool ok = g_disk_cb.replace_image_index(idx, &info);
        g_disk_cb.set_eject_state(false);
        return ok ? 1 : 0;
    }
    return host_load_game(path);
}

EMSCRIPTEN_KEEPALIVE
void host_run_frame(void) {
    if (!g_loaded) return;
    g_audio_frames = 0;
    retro_run();
}

EMSCRIPTEN_KEEPALIVE
void host_reset(void) {
    if (g_loaded) retro_reset();
}

EMSCRIPTEN_KEEPALIVE
void host_set_joypad(unsigned port, unsigned mask) {
    if (port < 4) g_joy_mask[port] = (uint16_t)mask;
}

EMSCRIPTEN_KEEPALIVE
void host_set_analog(unsigned port, int x, int y) {
    if (port < 4) {
        g_analog_x[port] = (int16_t)x;
        g_analog_y[port] = (int16_t)y;
    }
}

EMSCRIPTEN_KEEPALIVE
void host_key_event(int down, unsigned keycode, unsigned character, unsigned modifiers) {
    if (keycode < MAX_KEYCODE) g_key_state[keycode] = down ? 1 : 0;
    if (g_kb_cb) g_kb_cb(down != 0, keycode, (uint32_t)character, (uint16_t)modifiers);
}

EMSCRIPTEN_KEEPALIVE uint8_t *host_get_video_ptr(void) { return g_video_rgba; }
EMSCRIPTEN_KEEPALIVE unsigned host_get_video_width(void) { return g_video_w; }
EMSCRIPTEN_KEEPALIVE unsigned host_get_video_height(void) { return g_video_h; }
EMSCRIPTEN_KEEPALIVE float *host_get_audio_ptr(void) { return g_audio_buf; }
EMSCRIPTEN_KEEPALIVE size_t host_get_audio_frames(void) { return g_audio_frames; }
EMSCRIPTEN_KEEPALIVE double host_get_fps(void) { return g_fps; }
EMSCRIPTEN_KEEPALIVE double host_get_sample_rate(void) { return g_sample_rate; }
EMSCRIPTEN_KEEPALIVE int host_get_fastforward(void) { return g_fastforward ? 1 : 0; }
EMSCRIPTEN_KEEPALIVE size_t host_serialize_size(void) { return g_loaded ? retro_serialize_size() : 0; }
EMSCRIPTEN_KEEPALIVE int host_serialize(uint8_t *buf, size_t size) { return (g_loaded && retro_serialize(buf, size)) ? 1 : 0; }
EMSCRIPTEN_KEEPALIVE int host_unserialize(const uint8_t *buf, size_t size) { return (g_loaded && retro_unserialize(buf, size)) ? 1 : 0; }
