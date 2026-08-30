const DEFAULT_EMOTIONS = {
  neutral: { duration: 260, transitionSpeed: 0.15, eye: { shape: 'rounded', width: 72, height: 50, openness: 1, tilt: 0, pupilScale: 0.34 }, mouth: { curve: 0.06, width: 132, height: 24, open: 0.05, y: 294 }, eyebrow: { offsetY: 0, innerTilt: 0, outerTilt: 0, thickness: 10 }, colors: { background: '#111827', feature: '#f8fafc', accent: '#38bdf8', glow: 'rgba(56,189,248,0.35)' }, keyframes: ['breathing', 'blink'] },
  happy: { duration: 210, transitionSpeed: 0.22, eye: { shape: 'smile', width: 78, height: 34, openness: 0.72, tilt: 0.08, pupilScale: 0.22 }, mouth: { curve: 0.78, width: 152, height: 38, open: 0.14, y: 288 }, eyebrow: { offsetY: -10, innerTilt: -0.18, outerTilt: 0.15, thickness: 11 }, colors: { background: '#0f172a', feature: '#fef3c7', accent: '#f59e0b', glow: 'rgba(245,158,11,0.45)' }, keyframes: ['happyPulse', 'sparkle'] },
  sad: { duration: 320, transitionSpeed: 0.12, eye: { shape: 'oval', width: 70, height: 38, openness: 0.66, tilt: -0.06, pupilScale: 0.3 }, mouth: { curve: -0.82, width: 118, height: 28, open: 0.04, y: 308 }, eyebrow: { offsetY: 8, innerTilt: 0.26, outerTilt: -0.2, thickness: 10 }, colors: { background: '#0f172a', feature: '#dbeafe', accent: '#60a5fa', glow: 'rgba(96,165,250,0.35)' }, keyframes: ['sadFloat', 'drift'] },
  angry: { duration: 170, transitionSpeed: 0.3, eye: { shape: 'slit', width: 76, height: 24, openness: 0.46, tilt: 0.04, pupilScale: 0.18 }, mouth: { curve: -0.16, width: 126, height: 24, open: 0.22, y: 290 }, eyebrow: { offsetY: -20, innerTilt: 0.44, outerTilt: -0.42, thickness: 13 }, colors: { background: '#111827', feature: '#fee2e2', accent: '#ef4444', glow: 'rgba(239,68,68,0.42)' }, keyframes: ['angryShake', 'ember'] },
  surprised: { duration: 150, transitionSpeed: 0.34, eye: { shape: 'round', width: 70, height: 78, openness: 1, tilt: 0, pupilScale: 0.2 }, mouth: { curve: 0, width: 88, height: 84, open: 0.98, y: 292 }, eyebrow: { offsetY: -24, innerTilt: -0.05, outerTilt: 0.05, thickness: 9 }, colors: { background: '#0b1120', feature: '#f8fafc', accent: '#a855f7', glow: 'rgba(168,85,247,0.4)' }, keyframes: ['surprisePop', 'haloSpin'] },
  excited: { duration: 150, transitionSpeed: 0.32, eye: { shape: 'spark', width: 82, height: 40, openness: 0.88, tilt: 0.1, pupilScale: 0.24 }, mouth: { curve: 0.54, width: 156, height: 44, open: 0.36, y: 284 }, eyebrow: { offsetY: -10, innerTilt: -0.2, outerTilt: 0.18, thickness: 12 }, colors: { background: '#111827', feature: '#dcfce7', accent: '#22c55e', glow: 'rgba(34,197,94,0.4)' }, keyframes: ['excitedBounce', 'sparkle'] },
  sleepy: { duration: 420, transitionSpeed: 0.08, eye: { shape: 'closed', width: 88, height: 18, openness: 0.2, tilt: -0.04, pupilScale: 0.14 }, mouth: { curve: -0.04, width: 114, height: 18, open: 0.02, y: 300 }, eyebrow: { offsetY: 12, innerTilt: -0.08, outerTilt: 0.08, thickness: 8 }, colors: { background: '#0f172a', feature: '#e0e7ff', accent: '#818cf8', glow: 'rgba(129,140,248,0.3)' }, keyframes: ['sleepyFloat', 'snore'] },
  confused: { duration: 260, transitionSpeed: 0.16, eye: { shape: 'oval', width: 74, height: 44, openness: 0.84, tilt: 0, pupilScale: 0.24 }, mouth: { curve: 0.18, width: 112, height: 24, open: 0.08, y: 302 }, eyebrow: { offsetY: -4, innerTilt: 0.3, outerTilt: -0.34, thickness: 10 }, colors: { background: '#111827', feature: '#f8fafc', accent: '#f97316', glow: 'rgba(249,115,22,0.35)' }, keyframes: ['confusedTilt', 'drift'] },
  love: { duration: 180, transitionSpeed: 0.24, eye: { shape: 'heart', width: 76, height: 60, openness: 1, tilt: 0.02, pupilScale: 0 }, mouth: { curve: 0.48, width: 138, height: 34, open: 0.22, y: 290 }, eyebrow: { offsetY: -12, innerTilt: -0.08, outerTilt: 0.08, thickness: 10 }, colors: { background: '#111827', feature: '#fce7f3', accent: '#ec4899', glow: 'rgba(236,72,153,0.44)' }, keyframes: ['heartbeat', 'heartBurst'] },
  wink: { duration: 160, transitionSpeed: 0.3, eye: { shape: 'wink', width: 78, height: 40, openness: 0.84, tilt: 0.04, pupilScale: 0.22 }, mouth: { curve: 0.44, width: 142, height: 30, open: 0.08, y: 288 }, eyebrow: { offsetY: -8, innerTilt: -0.12, outerTilt: 0.16, thickness: 10 }, colors: { background: '#0f172a', feature: '#fef3c7', accent: '#f472b6', glow: 'rgba(244,114,182,0.35)' }, keyframes: ['winkFlash', 'sparkle'] },
  thinking: { duration: 240, transitionSpeed: 0.14, eye: { shape: 'oval', width: 72, height: 38, openness: 0.76, tilt: 0, pupilScale: 0.22 }, mouth: { curve: -0.1, width: 118, height: 22, open: 0.03, y: 302 }, eyebrow: { offsetY: -6, innerTilt: 0.08, outerTilt: -0.26, thickness: 9 }, colors: { background: '#0f172a', feature: '#e2e8f0', accent: '#14b8a6', glow: 'rgba(20,184,166,0.35)' }, keyframes: ['thinkingPulse', 'orbit'] }
};

const SVG_NS = 'http://www.w3.org/2000/svg';

export class FaceUI {
  constructor(container, options = {}) {
    if (!container) throw new Error('FaceUI requires a container element.');
    this.container = container;
    this.size = options.size ?? 460;
    this.emotions = { ...DEFAULT_EMOTIONS, ...(options.emotions || {}) };
    this.currentEmotion = options.initialEmotion || 'neutral';
    this.currentIntensity = options.intensity ?? 1;
    this.cursorTracking = false;
    this.pointer = { x: 0, y: 0 };
    this.frame = null;
    this.startTime = performance.now();
    this.transitionStart = this.startTime;
    this.transitionDuration = this.emotions[this.currentEmotion]?.duration || 260;
    this.sourceState = this.#snapshot(this.currentEmotion, this.currentIntensity);
    this.targetState = this.#snapshot(this.currentEmotion, this.currentIntensity);
    this.state = structuredClone(this.targetState);
    this.#build();
    this.#applyEmotionClass(this.currentEmotion);
    this.animate = this.animate.bind(this);
    this._boundPointer = this.#handlePointer.bind(this);
    this.frame = requestAnimationFrame(this.animate);
  }

  static async loadEmotionDefinitions(url = './emotions.json') {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Failed to load emotions from ${url}`);
    return response.json();
  }

  setEmotion(name, intensity = 1) {
    if (!this.emotions[name]) name = 'neutral';
    this.currentEmotion = name;
    this.currentIntensity = Math.max(0, Math.min(1, intensity));
    this.sourceState = structuredClone(this.state);
    this.targetState = this.#snapshot(name, this.currentIntensity);
    this.transitionStart = performance.now();
    this.transitionDuration = this.emotions[name].duration || 240;
    this.#applyEmotionClass(name);
    return this;
  }

  updateEmotionSet(emotions) {
    this.emotions = { ...this.emotions, ...emotions };
    this.setEmotion(this.currentEmotion, this.currentIntensity);
  }

  trackCursor(enabled = true) {
    if (enabled && !this.cursorTracking) {
      window.addEventListener('pointermove', this._boundPointer, { passive: true });
      this.cursorTracking = true;
    } else if (!enabled && this.cursorTracking) {
      window.removeEventListener('pointermove', this._boundPointer);
      this.cursorTracking = false;
      this.pointer = { x: 0, y: 0 };
    }
    return this;
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    window.removeEventListener('pointermove', this._boundPointer);
    this.container.innerHTML = '';
  }

  animate(now) {
    const elapsed = now - this.transitionStart;
    const t = Math.min(1, elapsed / Math.max(this.transitionDuration, 1));
    const eased = this.#ease(t);
    this.state = this.#lerpState(this.sourceState, this.targetState, eased);
    const emotion = this.emotions[this.currentEmotion] || this.emotions.neutral;
    const pulse = Math.sin((now - this.startTime) / 1000 * (2 + this.currentIntensity * 3));
    const bob = Math.sin((now - this.startTime) / 1400) * 5 * (0.3 + this.currentIntensity * 0.7);
    this.#applyVisuals(this.state, emotion, pulse, bob, now);
    this.frame = requestAnimationFrame(this.animate);
  }

  #build() {
    this.container.classList.add('face-ui-host');
    this.root = document.createElement('div');
    this.root.className = 'face-shell emotion-neutral';
    this.root.style.setProperty('--face-size', `${this.size}px`);

    this.svg = document.createElementNS(SVG_NS, 'svg');
    this.svg.setAttribute('viewBox', '0 0 460 460');
    this.svg.classList.add('face-stage');

    this.halo = document.createElementNS(SVG_NS, 'circle');
    this.halo.setAttribute('cx', '230');
    this.halo.setAttribute('cy', '230');
    this.halo.setAttribute('r', '214');
    this.halo.setAttribute('fill', 'none');
    this.halo.setAttribute('stroke-width', '10');

    this.face = document.createElementNS(SVG_NS, 'circle');
    this.face.setAttribute('cx', '230');
    this.face.setAttribute('cy', '230');
    this.face.setAttribute('r', '206');

    this.leftBrow = document.createElementNS(SVG_NS, 'path');
    this.rightBrow = document.createElementNS(SVG_NS, 'path');
    this.leftEye = document.createElementNS(SVG_NS, 'path');
    this.rightEye = document.createElementNS(SVG_NS, 'path');
    this.leftPupil = document.createElementNS(SVG_NS, 'circle');
    this.rightPupil = document.createElementNS(SVG_NS, 'circle');
    this.mouth = document.createElementNS(SVG_NS, 'path');
    this.mouthFill = document.createElementNS(SVG_NS, 'path');

    [this.leftBrow, this.rightBrow, this.leftEye, this.rightEye, this.mouth].forEach((el) => {
      el.setAttribute('fill', 'none');
      el.setAttribute('stroke-linecap', 'round');
      el.setAttribute('stroke-linejoin', 'round');
    });

    this.mouthFill.setAttribute('opacity', '0.65');

    this.particles = document.createElement('div');
    this.particles.className = 'face-particles';
    for (let i = 0; i < 10; i += 1) {
      const particle = document.createElement('span');
      particle.style.setProperty('--particle-index', String(i));
      particle.style.setProperty('--particle-angle', `${i * 36}deg`);
      this.particles.appendChild(particle);
    }

    this.svg.append(this.halo, this.face, this.leftBrow, this.rightBrow, this.leftEye, this.rightEye, this.leftPupil, this.rightPupil, this.mouthFill, this.mouth);
    this.root.append(this.svg, this.particles);
    this.container.replaceChildren(this.root);
  }

  #applyEmotionClass(name) {
    const classes = [...this.root.classList].filter((value) => value.startsWith('emotion-'));
    classes.forEach((value) => this.root.classList.remove(value));
    this.root.classList.add(`emotion-${name}`);
  }

  #handlePointer(event) {
    const rect = this.root.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    this.pointer = { x: (x - 0.5) * 18, y: (y - 0.5) * 14 };
  }

  #snapshot(name, intensity) {
    const emotion = this.emotions[name] || this.emotions.neutral;
    return {
      name,
      intensity,
      eyeWidth: emotion.eye.width,
      eyeHeight: emotion.eye.height,
      openness: emotion.eye.openness,
      eyeTilt: emotion.eye.tilt,
      pupilScale: emotion.eye.pupilScale,
      mouthCurve: emotion.mouth.curve,
      mouthWidth: emotion.mouth.width,
      mouthHeight: emotion.mouth.height,
      mouthOpen: emotion.mouth.open,
      mouthY: emotion.mouth.y,
      browOffsetY: emotion.eyebrow.offsetY,
      browInnerTilt: emotion.eyebrow.innerTilt,
      browOuterTilt: emotion.eyebrow.outerTilt,
      browThickness: emotion.eyebrow.thickness,
      colors: { ...emotion.colors },
      eyeShape: emotion.eye.shape,
      keyframes: emotion.keyframes,
      transitionSpeed: emotion.transitionSpeed,
      wink: name === 'wink' ? 1 : 0
    };
  }

  #lerpState(from, to, t) {
    const pick = (field) => this.#lerp(from[field], to[field], t);
    return {
      ...to,
      intensity: this.#lerp(from.intensity, to.intensity, t),
      eyeWidth: pick('eyeWidth'),
      eyeHeight: pick('eyeHeight'),
      openness: pick('openness'),
      eyeTilt: pick('eyeTilt'),
      pupilScale: pick('pupilScale'),
      mouthCurve: pick('mouthCurve'),
      mouthWidth: pick('mouthWidth'),
      mouthHeight: pick('mouthHeight'),
      mouthOpen: pick('mouthOpen'),
      mouthY: pick('mouthY'),
      browOffsetY: pick('browOffsetY'),
      browInnerTilt: pick('browInnerTilt'),
      browOuterTilt: pick('browOuterTilt'),
      browThickness: pick('browThickness'),
      wink: pick('wink'),
      colors: {
        background: this.#mixColor(from.colors.background, to.colors.background, t),
        feature: this.#mixColor(from.colors.feature, to.colors.feature, t),
        accent: this.#mixColor(from.colors.accent, to.colors.accent, t),
        glow: to.colors.glow
      }
    };
  }

  #applyVisuals(state, emotion, pulse, bob, now) {
    this.root.style.setProperty('--accent', state.colors.accent);
    this.root.style.setProperty('--glow', emotion.colors.glow);
    this.root.style.setProperty('--face-bg', state.colors.background);
    this.face.setAttribute('fill', state.colors.background);
    this.halo.setAttribute('stroke', state.colors.accent);
    this.halo.setAttribute('stroke-opacity', String(0.45 + Math.abs(pulse) * 0.2));
    this.halo.setAttribute('transform', `rotate(${(now / 50) % 360} 230 230)`);

    const leftEyeCenter = { x: 170, y: 186 + bob };
    const rightEyeCenter = { x: 290, y: 186 + bob };
    const blink = 1 - Math.max(0, Math.sin((now - this.startTime) / 9000 * Math.PI * 2)) * 0.2;
    const leftOpen = state.openness * blink * (1 - state.wink * 0.82);
    const rightOpen = state.openness * blink;

    this.leftEye.setAttribute('d', this.#eyePath(leftEyeCenter, state, leftOpen, true));
    this.rightEye.setAttribute('d', this.#eyePath(rightEyeCenter, state, rightOpen, false));
    this.leftEye.setAttribute('stroke', state.colors.feature);
    this.rightEye.setAttribute('stroke', state.colors.feature);
    this.leftEye.setAttribute('stroke-width', '12');
    this.rightEye.setAttribute('stroke-width', '12');

    const gazeX = this.cursorTracking ? this.pointer.x : 0;
    const gazeY = this.cursorTracking ? this.pointer.y : 0;
    const pupilRadius = Math.max(5, state.eyeHeight * state.pupilScale * 0.4);
    const pupilFill = state.colors.background;
    [this.leftPupil, this.rightPupil].forEach((pupil, index) => {
      pupil.setAttribute('r', String(pupilRadius));
      pupil.setAttribute('fill', pupilFill);
      const base = index === 0 ? leftEyeCenter : rightEyeCenter;
      pupil.setAttribute('cx', String(base.x + gazeX));
      pupil.setAttribute('cy', String(base.y + gazeY + 2));
    });

    if (state.eyeShape === 'heart') {
      this.leftPupil.setAttribute('r', '0');
      this.rightPupil.setAttribute('r', '0');
      this.leftEye.setAttribute('d', this.#heartPath(leftEyeCenter));
      this.rightEye.setAttribute('d', this.#heartPath(rightEyeCenter));
      this.leftEye.setAttribute('fill', state.colors.accent);
      this.rightEye.setAttribute('fill', state.colors.accent);
    } else {
      this.leftEye.setAttribute('fill', 'none');
      this.rightEye.setAttribute('fill', 'none');
    }

    this.leftBrow.setAttribute('d', this.#browPath(leftEyeCenter, state, true));
    this.rightBrow.setAttribute('d', this.#browPath(rightEyeCenter, state, false));
    this.leftBrow.setAttribute('stroke', state.colors.feature);
    this.rightBrow.setAttribute('stroke', state.colors.feature);
    this.leftBrow.setAttribute('stroke-width', String(state.browThickness));
    this.rightBrow.setAttribute('stroke-width', String(state.browThickness));

    const mouth = this.#mouthPath(state, bob, pulse);
    this.mouth.setAttribute('d', mouth.stroke);
    this.mouthFill.setAttribute('d', mouth.fill);
    this.mouth.setAttribute('stroke', state.colors.feature);
    this.mouth.setAttribute('stroke-width', '12');
    this.mouthFill.setAttribute('fill', state.colors.accent);
    this.mouthFill.setAttribute('opacity', String(Math.min(0.72, state.mouthOpen)));

    const scale = 1 + Math.abs(pulse) * 0.012 * (0.5 + state.intensity);
    this.root.style.transform = `scale(${scale})`;
  }

  #eyePath(center, state, openness, left) {
    const width = state.eyeWidth;
    const height = Math.max(4, state.eyeHeight * Math.max(openness, 0.16));
    const tilt = state.eyeTilt * (left ? -1 : 1) * 28;
    const curve = state.eyeShape === 'slit' || state.eyeShape === 'closed' ? 0.2 : 0.8;
    const yTop = center.y - height / 2;
    const yBottom = center.y + height / 2;
    return [
      `M ${center.x - width / 2} ${center.y}`,
      `Q ${center.x} ${yTop - tilt * curve} ${center.x + width / 2} ${center.y}`,
      `Q ${center.x} ${yBottom + tilt * 0.2} ${center.x - width / 2} ${center.y}`
    ].join(' ');
  }

  #heartPath(center) {
    const size = 26;
    return [
      `M ${center.x} ${center.y + size}`,
      `C ${center.x - size * 1.2} ${center.y}, ${center.x - size * 1.3} ${center.y - size * 0.9}, ${center.x} ${center.y - size * 0.15}`,
      `C ${center.x + size * 1.3} ${center.y - size * 0.9}, ${center.x + size * 1.2} ${center.y}, ${center.x} ${center.y + size}`
    ].join(' ');
  }

  #browPath(center, state, left) {
    const width = 104;
    const sign = left ? -1 : 1;
    const startX = center.x - width / 2;
    const endX = center.x + width / 2;
    const baseY = center.y - 58 + state.browOffsetY;
    const startY = baseY + state.browInnerTilt * 36 * sign;
    const endY = baseY + state.browOuterTilt * 36 * sign;
    return `M ${startX} ${startY} Q ${center.x} ${baseY - 8} ${endX} ${endY}`;
  }

  #mouthPath(state, bob, pulse) {
    const y = state.mouthY + bob;
    const width = state.mouthWidth;
    const curveDepth = state.mouthCurve * 60;
    const openDepth = state.mouthOpen * 55 * (1 + Math.abs(pulse) * 0.15);
    const leftX = 230 - width / 2;
    const rightX = 230 + width / 2;
    const controlY = y + curveDepth;
    return {
      stroke: `M ${leftX} ${y} Q 230 ${controlY} ${rightX} ${y}`,
      fill: `M ${leftX} ${y} Q 230 ${controlY} ${rightX} ${y} Q 230 ${y + openDepth} ${leftX} ${y} Z`
    };
  }

  #mixColor(a, b, t) {
    const toRgb = (color) => {
      if (color.startsWith('rgb')) {
        return color.match(/\d+/g).slice(0, 3).map(Number);
      }
      const clean = color.replace('#', '');
      const value = clean.length === 3
        ? clean.split('').map((c) => c + c).join('')
        : clean;
      return [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16));
    };
    const [ar, ag, ab] = toRgb(a);
    const [br, bg, bb] = toRgb(b);
    const mix = (x, y) => Math.round(this.#lerp(x, y, t));
    return `rgb(${mix(ar, br)}, ${mix(ag, bg)}, ${mix(ab, bb)})`;
  }

  #lerp(a, b, t) {
    return a + (b - a) * t;
  }

  #ease(t) {
    return t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2;
  }
}

if (typeof window !== 'undefined') {
  window.FaceUI = FaceUI;
}

export default FaceUI;
