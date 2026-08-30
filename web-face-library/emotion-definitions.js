/**
 * emotion-definitions.js  –  AI Wearable Face UI
 *
 * Each emotion is a set of numeric / colour parameters consumed by
 * face-engine.js.  All values are normalised (0-1) unless otherwise noted.
 *
 * Parameters:
 *   bgColor      – Face background fill colour.
 *   eyeColor     – Eye and mouth stroke colour.
 *   eyeHeight    – Vertical eye scale (1 = full, 0.02 = closed blink).
 *   eyeTilt      – Eye ellipse rotation in radians.
 *   browLeft     – Left-brow vertical offset  (-1 angry … +1 raised).
 *   browRight    – Right-brow vertical offset.
 *   mouthCurve   – Mouth quadratic control point direction (+1 smile, -1 frown).
 *   blush        – Cheek blush alpha multiplier (0 = none, 1 = full).
 *   sparkle      – Sparkle density multiplier (0 = none, 1 = full).
 *   intensity    – Default intensity 0-100 (overridden at runtime by API).
 */

export const EMOTIONS = {
    neutral: {
        bgColor:    '#1a1a2e',
        eyeColor:   '#e0e0ff',
        eyeHeight:  1.0,
        eyeTilt:    0,
        browLeft:   0,
        browRight:  0,
        mouthCurve: 0,
        blush:      0,
        sparkle:    0,
        intensity:  50,
    },

    happy: {
        bgColor:    '#0d2137',
        eyeColor:   '#ffffff',
        eyeHeight:  0.85,
        eyeTilt:    -0.1,
        browLeft:   0.3,
        browRight:  0.3,
        mouthCurve: 1.0,
        blush:      0.5,
        sparkle:    0.3,
        intensity:  75,
    },

    sad: {
        bgColor:    '#0e0e1f',
        eyeColor:   '#a0c4ff',
        eyeHeight:  0.75,
        eyeTilt:    0.15,
        browLeft:   -0.4,
        browRight:  -0.4,
        mouthCurve: -0.8,
        blush:      0,
        sparkle:    0,
        intensity:  30,
    },

    angry: {
        bgColor:    '#1f0a0a',
        eyeColor:   '#ff5555',
        eyeHeight:  0.7,
        eyeTilt:    0.2,
        browLeft:   -1.0,
        browRight:  -1.0,
        mouthCurve: -0.5,
        blush:      0,
        sparkle:    0,
        intensity:  90,
    },

    surprised: {
        bgColor:    '#0d1a2f',
        eyeColor:   '#ffffff',
        eyeHeight:  1.4,
        eyeTilt:    0,
        browLeft:   1.0,
        browRight:  1.0,
        mouthCurve: -0.3,   // O-shaped mouth approximation
        blush:      0.2,
        sparkle:    0.1,
        intensity:  80,
    },

    love: {
        bgColor:    '#1f0a15',
        eyeColor:   '#ff85c2',
        eyeHeight:  0.9,
        eyeTilt:    -0.05,
        browLeft:   0.4,
        browRight:  0.4,
        mouthCurve: 0.9,
        blush:      0.9,
        sparkle:    0.8,
        intensity:  95,
    },

    confused: {
        bgColor:    '#0e1520',
        eyeColor:   '#c8d8ff',
        eyeHeight:  0.9,
        eyeTilt:    0,
        browLeft:   -0.5,
        browRight:  0.5,
        mouthCurve: -0.2,
        blush:      0,
        sparkle:    0,
        intensity:  40,
    },

    sleepy: {
        bgColor:    '#0a0a1a',
        eyeColor:   '#8888cc',
        eyeHeight:  0.3,
        eyeTilt:    0.05,
        browLeft:   -0.2,
        browRight:  -0.2,
        mouthCurve: -0.1,
        blush:      0,
        sparkle:    0,
        intensity:  20,
    },

    excited: {
        bgColor:    '#0d1f30',
        eyeColor:   '#ffee00',
        eyeHeight:  1.2,
        eyeTilt:    -0.05,
        browLeft:   0.7,
        browRight:  0.7,
        mouthCurve: 1.2,
        blush:      0.4,
        sparkle:    1.0,
        intensity:  100,
    },

    wink: {
        bgColor:    '#0d2137',
        eyeColor:   '#ffffff',
        eyeHeight:  1.0,   // right eye animated to 0.05 at runtime
        eyeTilt:    0,
        browLeft:   0.2,
        browRight:  0.6,
        mouthCurve: 0.7,
        blush:      0.3,
        sparkle:    0.1,
        intensity:  60,
    },

    playful: {
        bgColor:    '#12162b',
        eyeColor:   '#b0f0ff',
        eyeHeight:  1.0,
        eyeTilt:    -0.1,
        browLeft:   0.5,
        browRight:  -0.1,
        mouthCurve: 0.6,
        blush:      0.2,
        sparkle:    0.4,
        intensity:  65,
    },

    scared: {
        bgColor:    '#0a0a14',
        eyeColor:   '#ffffff',
        eyeHeight:  1.5,
        eyeTilt:    0,
        browLeft:   0.8,
        browRight:  0.8,
        mouthCurve: -0.6,
        blush:      0,
        sparkle:    0,
        intensity:  85,
    },

    bored: {
        bgColor:    '#131313',
        eyeColor:   '#999999',
        eyeHeight:  0.55,
        eyeTilt:    0.05,
        browLeft:   -0.1,
        browRight:  -0.1,
        mouthCurve: -0.15,
        blush:      0,
        sparkle:    0,
        intensity:  20,
    },

    proud: {
        bgColor:    '#0a1020',
        eyeColor:   '#ffd700',
        eyeHeight:  0.85,
        eyeTilt:    -0.05,
        browLeft:   0.6,
        browRight:  0.6,
        mouthCurve: 0.8,
        blush:      0.1,
        sparkle:    0.2,
        intensity:  70,
    },

    embarrassed: {
        bgColor:    '#1a0a12',
        eyeColor:   '#ffaaaa',
        eyeHeight:  0.7,
        eyeTilt:    0.1,
        browLeft:   -0.3,
        browRight:  -0.3,
        mouthCurve: -0.1,
        blush:      1.0,
        sparkle:    0,
        intensity:  80,
    },

    thinking: {
        bgColor:    '#0e1420',
        eyeColor:   '#b0d0ff',
        eyeHeight:  0.9,
        eyeTilt:    0,
        browLeft:   -0.2,
        browRight:  0.8,
        mouthCurve: 0.1,
        blush:      0,
        sparkle:    0,
        intensity:  45,
    },
};

/** All valid emotion names. */
export const EMOTION_NAMES = Object.keys(EMOTIONS);

/**
 * Determine the dominant emotion from a text string using keyword matching.
 *
 * @param {string} text          Text to analyse.
 * @returns {{ emotion: string, confidence: number, intensity: number }}
 */
export function extractEmotion(text) {
    const lower = text.toLowerCase();

    const map = {
        happy:       ['happy', 'joy', 'excited', 'delighted', 'glad', 'cheerful', 'wonderful', 'great', 'fantastic'],
        sad:         ['sad', 'depressed', 'unhappy', 'down', 'melancholy', 'sorrowful', 'miserable', 'cry'],
        angry:       ['angry', 'furious', 'enraged', 'frustrated', 'annoyed', 'irritated', 'livid', 'mad'],
        surprised:   ['surprised', 'shocked', 'amazed', 'astonished', 'wow', 'unexpected', 'unbelievable'],
        love:        ['love', 'adore', 'cherish', 'heart', 'passionate', 'affectionate', 'romantic'],
        confused:    ['confused', 'puzzled', 'uncertain', 'not sure', 'unclear', 'bewildered', 'lost'],
        sleepy:      ['sleepy', 'tired', 'exhausted', 'yawning', 'weary', 'drowsy', 'sleep'],
        excited:     ['excited', 'thrilled', 'pumped', 'energized', 'enthusiastic', 'stoked', 'amazing'],
        scared:      ['scared', 'afraid', 'terrified', 'fear', 'nervous', 'horrified', 'panic'],
        playful:     ['playful', 'silly', 'fun', 'joking', 'tease', 'mischievous'],
        proud:       ['proud', 'accomplished', 'achievement', 'success', 'confident', 'excellent'],
        embarrassed: ['embarrassed', 'awkward', 'blush', 'sorry', 'oops', 'mistake'],
        thinking:    ['thinking', 'pondering', 'considering', 'perhaps', 'maybe', 'wonder', 'hmm'],
        bored:       ['bored', 'boring', 'dull', 'tedious', 'monotonous', 'whatever'],
        wink:        ['wink', 'winking', 'flirt', 'teasing'],
    };

    let best = 'neutral';
    let bestScore = 0;

    for (const [emotion, keywords] of Object.entries(map)) {
        let score = 0;
        for (const kw of keywords) {
            if (lower.includes(kw)) score++;
        }
        if (score > bestScore) {
            bestScore = score;
            best      = emotion;
        }
    }

    return {
        emotion:    best,
        confidence: bestScore > 0 ? Math.min(bestScore / 3, 1) : 0,
        intensity:  Math.min(30 + bestScore * 20, 100),
    };
}
