/**
 * face-engine.js  –  AI Wearable Face UI  (web-face-library)
 *
 * Pure-JS animated robot face for browser and Electron environments.
 * No external dependencies.
 *
 * Usage:
 *   const face = new FaceEngine('#face-canvas');
 *   face.setEmotion('happy');
 *   face.setEmotion('sad', { smooth: true, intensity: 70, duration: 2000 });
 */

import { EMOTIONS } from './emotion-definitions.js';

const DEFAULT_OPTIONS = {
    smooth:    true,
    intensity: 50,
    duration:  0,       // ms – 0 = hold indefinitely
    fps:       60,
};

export class FaceEngine {
    /**
     * @param {string|HTMLElement} container  CSS selector or DOM element
     * @param {object}             options    Override defaults
     */
    constructor(container, options = {}) {
        this._opts       = Object.assign({}, DEFAULT_OPTIONS, options);
        this._container  = typeof container === 'string'
                               ? document.querySelector(container)
                               : container;
        if (!this._container) {
            throw new Error(`FaceEngine: container "${container}" not found`);
        }

        this._canvas  = this._createCanvas();
        this._ctx     = this._canvas.getContext('2d');
        this._emotion = 'neutral';
        this._target  = EMOTIONS['neutral'];
        this._current = Object.assign({}, this._target);
        this._holdTimer  = null;
        this._blinkTimer = null;

        this._container.appendChild(this._canvas);
        this._startLoop();
        this._scheduleNextBlink();
    }

    /* ── Public API ──────────────────────────────────────────────────────── */

    /**
     * Transition to a named emotion.
     *
     * @param {string} name         Emotion name (see emotion-definitions.js).
     * @param {object} [overrides]  { smooth, intensity, duration }.
     */
    setEmotion(name, overrides = {}) {
        const def = EMOTIONS[name] || EMOTIONS['neutral'];
        this._emotion = name in EMOTIONS ? name : 'neutral';
        this._target  = Object.assign({}, def, {
            intensity: overrides.intensity !== undefined
                           ? overrides.intensity
                           : this._opts.intensity,
        });

        const smooth = overrides.smooth !== undefined
                           ? overrides.smooth
                           : this._opts.smooth;
        if (!smooth) {
            this._current = Object.assign({}, this._target);
        }

        const dur = overrides.duration !== undefined
                        ? overrides.duration
                        : this._opts.duration;
        if (this._holdTimer) {
            clearTimeout(this._holdTimer);
            this._holdTimer = null;
        }
        if (dur > 0) {
            // Clamp to a reasonable maximum (60 s) to prevent resource exhaustion
            // from excessively large user-supplied durations.
            const safeDur = Math.min(dur, 60000);
            this._holdTimer = setTimeout(() => this.setEmotion('neutral'), safeDur);
        }
    }

    /** Returns the current emotion name. */
    getEmotion() { return this._emotion; }

    /** Stop animation loop and remove canvas from DOM. */
    destroy() {
        cancelAnimationFrame(this._rafId);
        clearTimeout(this._holdTimer);
        clearTimeout(this._blinkTimer);
        this._canvas.remove();
    }

    /* ── Internal helpers ────────────────────────────────────────────────── */

    _createCanvas() {
        const c = document.createElement('canvas');
        c.width  = this._container.clientWidth  || 460;
        c.height = this._container.clientHeight || 460;
        c.style.cssText = 'display:block;border-radius:50%;';
        return c;
    }

    _startLoop() {
        const loop = () => {
            this._interpolate();
            this._draw();
            this._rafId = requestAnimationFrame(loop);
        };
        this._rafId = requestAnimationFrame(loop);
    }

    /** Lerp current face state towards target. */
    _interpolate() {
        const SPEED = 0.12;
        for (const key of Object.keys(this._target)) {
            if (typeof this._target[key] === 'number') {
                this._current[key] = this._current[key] +
                    (this._target[key] - this._current[key]) * SPEED;
            }
        }
    }

    _scheduleNextBlink() {
        const delay = 2000 + Math.random() * 4000;
        this._blinkTimer = setTimeout(() => {
            this._blink();
            this._scheduleNextBlink();
        }, delay);
    }

    _blink() {
        const savedEyeH = this._current.eyeHeight;
        this._current.eyeHeight = 0.02;
        setTimeout(() => {
            this._current.eyeHeight = savedEyeH;
        }, 120);
    }

    /* ── Renderer ────────────────────────────────────────────────────────── */

    _draw() {
        const ctx = this._ctx;
        const W   = this._canvas.width;
        const H   = this._canvas.height;
        const cx  = W / 2;
        const cy  = H / 2;
        const r   = Math.min(W, H) * 0.45;
        const s   = this._current;

        /* Background circle */
        ctx.clearRect(0, 0, W, H);
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = s.bgColor || '#1a1a2e';
        ctx.fill();
        ctx.restore();

        /* Eyes */
        this._drawEye(ctx, cx - r * 0.28, cy - r * 0.08, s);
        this._drawEye(ctx, cx + r * 0.28, cy - r * 0.08, s);

        /* Mouth */
        this._drawMouth(ctx, cx, cy + r * 0.28, r, s);

        /* Blush (intensity-driven) */
        if (s.blush > 0) {
            const alpha = Math.min(s.blush * (s.intensity || 50) / 100, 0.6);
            ctx.save();
            ctx.globalAlpha = alpha;
            this._drawBlush(ctx, cx - r * 0.38, cy + r * 0.05);
            this._drawBlush(ctx, cx + r * 0.38, cy + r * 0.05);
            ctx.restore();
        }

        /* Sparkles (excited / love) */
        if (s.sparkle > 0.1 && (s.intensity || 50) > 40) {
            this._drawSparkles(ctx, cx, cy, r, s.sparkle);
        }
    }

    _drawEye(ctx, x, y, s) {
        const w = this._canvas.width  * 0.13;
        const h = this._canvas.height * 0.13 * Math.max(s.eyeHeight, 0.02);
        ctx.save();
        ctx.fillStyle = s.eyeColor || '#ffffff';
        ctx.beginPath();
        ctx.ellipse(x, y, w, h, s.eyeTilt || 0, 0, Math.PI * 2);
        ctx.fill();

        /* Pupil */
        ctx.fillStyle = '#1a1a2e';
        ctx.beginPath();
        ctx.arc(x + w * 0.1, y + h * 0.05, w * 0.35, 0, Math.PI * 2);
        ctx.fill();

        /* Eyebrow */
        const brow = y - h - this._canvas.height * 0.03;
        ctx.strokeStyle = s.eyeColor || '#ffffff';
        ctx.lineWidth   = 3;
        ctx.beginPath();
        ctx.moveTo(x - w, brow + (s.browLeft  || 0) * 10);
        ctx.lineTo(x + w, brow + (s.browRight || 0) * 10);
        ctx.stroke();
        ctx.restore();
    }

    _drawMouth(ctx, x, y, r, s) {
        const mw  = r * 0.45;
        const cp  = s.mouthCurve * r * 0.3;
        ctx.save();
        ctx.strokeStyle = s.eyeColor || '#ffffff';
        ctx.lineWidth   = 4;
        ctx.lineCap     = 'round';
        ctx.beginPath();
        ctx.moveTo(x - mw, y);
        ctx.quadraticCurveTo(x, y + cp, x + mw, y);
        ctx.stroke();
        ctx.restore();
    }

    _drawBlush(ctx, x, y) {
        const R = this._canvas.width * 0.07;
        const grad = ctx.createRadialGradient(x, y, 0, x, y, R);
        grad.addColorStop(0,   'rgba(255,150,150,0.8)');
        grad.addColorStop(1,   'rgba(255,150,150,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, R, 0, Math.PI * 2);
        ctx.fill();
    }

    _drawSparkles(ctx, cx, cy, r, intensity) {
        const count = Math.floor(intensity * 6);
        const now   = performance.now() / 1000;
        ctx.save();
        ctx.fillStyle = '#fff176';
        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2 + now * 0.8;
            const dist  = r * (0.6 + 0.2 * Math.sin(now * 2 + i));
            const sx    = cx + Math.cos(angle) * dist;
            const sy    = cy + Math.sin(angle) * dist;
            const size  = 3 + 2 * Math.abs(Math.sin(now + i));
            ctx.beginPath();
            ctx.arc(sx, sy, size, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }
}
