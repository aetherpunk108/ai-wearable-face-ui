import React, { useEffect, useRef } from 'react';

const EMOTION_COLORS = {
  neutral:     '#4fc3f7',
  happy:       '#ffee58',
  sad:         '#7986cb',
  angry:       '#ef5350',
  surprised:   '#ffffff',
  love:        '#f48fb1',
  confused:    '#b0bec5',
  sleepy:      '#9575cd',
  excited:     '#ffab40',
  wink:        '#aed581',
  playful:     '#4dd0e1',
  scared:      '#e0e0e0',
  bored:       '#78909c',
  proud:       '#ffd54f',
  embarrassed: '#ff80ab',
  thinking:    '#80cbc4',
};

const BG_COLORS = {
  neutral:     '#1a1a2e',
  happy:       '#0d2137',
  sad:         '#0e0e1f',
  angry:       '#1f0a0a',
  surprised:   '#0d1a2f',
  love:        '#1f0a15',
  confused:    '#0e1520',
  sleepy:      '#0a0a1a',
  excited:     '#0d1f30',
  wink:        '#0d2137',
  playful:     '#12162b',
  scared:      '#0a0a14',
  bored:       '#131313',
  proud:       '#0a1020',
  embarrassed: '#1a0a12',
  thinking:    '#0e1420',
};

export default function FaceViewer({ emotion }) {
  const canvasRef = useRef(null);
  const animRef   = useRef(null);
  const stateRef  = useRef({
    eyeHeight:  1.0,
    mouthCurve: 0,
    blush:      0,
    sparkle:    0,
    browLeft:   0,
    browRight:  0,
  });
  const targetRef = useRef({ ...stateRef.current });
  const blinkTimer = useRef(null);

  const TARGETS = {
    neutral:     { eyeHeight: 1.0,  mouthCurve:  0,    blush: 0,   sparkle: 0,   browLeft:  0,    browRight:  0    },
    happy:       { eyeHeight: 0.85, mouthCurve:  1.0,  blush: 0.5, sparkle: 0.3, browLeft:  0.3,  browRight:  0.3  },
    sad:         { eyeHeight: 0.75, mouthCurve: -0.8,  blush: 0,   sparkle: 0,   browLeft: -0.4,  browRight: -0.4  },
    angry:       { eyeHeight: 0.7,  mouthCurve: -0.5,  blush: 0,   sparkle: 0,   browLeft: -1.0,  browRight: -1.0  },
    surprised:   { eyeHeight: 1.4,  mouthCurve: -0.3,  blush: 0.2, sparkle: 0.1, browLeft:  1.0,  browRight:  1.0  },
    love:        { eyeHeight: 0.9,  mouthCurve:  0.9,  blush: 0.9, sparkle: 0.8, browLeft:  0.4,  browRight:  0.4  },
    confused:    { eyeHeight: 0.9,  mouthCurve: -0.2,  blush: 0,   sparkle: 0,   browLeft: -0.5,  browRight:  0.5  },
    sleepy:      { eyeHeight: 0.3,  mouthCurve: -0.1,  blush: 0,   sparkle: 0,   browLeft: -0.2,  browRight: -0.2  },
    excited:     { eyeHeight: 1.2,  mouthCurve:  1.2,  blush: 0.4, sparkle: 1.0, browLeft:  0.7,  browRight:  0.7  },
    wink:        { eyeHeight: 1.0,  mouthCurve:  0.7,  blush: 0.3, sparkle: 0.1, browLeft:  0.2,  browRight:  0.6  },
    playful:     { eyeHeight: 1.0,  mouthCurve:  0.6,  blush: 0.2, sparkle: 0.4, browLeft:  0.5,  browRight: -0.1  },
    scared:      { eyeHeight: 1.5,  mouthCurve: -0.6,  blush: 0,   sparkle: 0,   browLeft:  0.8,  browRight:  0.8  },
    bored:       { eyeHeight: 0.55, mouthCurve: -0.15, blush: 0,   sparkle: 0,   browLeft: -0.1,  browRight: -0.1  },
    proud:       { eyeHeight: 0.85, mouthCurve:  0.8,  blush: 0.1, sparkle: 0.2, browLeft:  0.6,  browRight:  0.6  },
    embarrassed: { eyeHeight: 0.7,  mouthCurve: -0.1,  blush: 1.0, sparkle: 0,   browLeft: -0.3,  browRight: -0.3  },
    thinking:    { eyeHeight: 0.9,  mouthCurve:  0.1,  blush: 0,   sparkle: 0,   browLeft: -0.2,  browRight:  0.8  },
  };

  useEffect(() => {
    targetRef.current = TARGETS[emotion] || TARGETS.neutral;
  }, [emotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const SIZE = 300;
    canvas.width  = SIZE;
    canvas.height = SIZE;

    function lerp(a, b, t) { return a + (b - a) * t; }

    function scheduleBlink() {
      const delay = 2000 + Math.random() * 4000;
      blinkTimer.current = setTimeout(() => {
        const saved = stateRef.current.eyeHeight;
        stateRef.current.eyeHeight = 0.02;
        setTimeout(() => {
          stateRef.current.eyeHeight = saved;
          scheduleBlink();
        }, 120);
      }, delay);
    }
    scheduleBlink();

    function draw(ts) {
      const s = stateRef.current;
      const t = targetRef.current;
      const SPEED = 0.1;
      for (const k of Object.keys(t)) {
        s[k] = lerp(s[k], t[k], SPEED);
      }

      const cx = SIZE / 2, cy = SIZE / 2, r = SIZE * 0.44;
      const col  = EMOTION_COLORS[emotion] || '#4fc3f7';
      const bg   = BG_COLORS[emotion]      || '#1a1a2e';

      ctx.clearRect(0, 0, SIZE, SIZE);

      // Face circle
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = bg;
      ctx.fill();

      // Eyes
      drawEye(ctx, cx - r * 0.28, cy - r * 0.08, r, s, col);
      drawEye(ctx, cx + r * 0.28, cy - r * 0.08, r, s, col);

      // Mouth
      ctx.strokeStyle = col;
      ctx.lineWidth   = 3;
      ctx.lineCap     = 'round';
      const mw  = r * 0.42;
      const cp  = s.mouthCurve * r * 0.28;
      const my  = cy + r * 0.28;
      ctx.beginPath();
      ctx.moveTo(cx - mw, my);
      ctx.quadraticCurveTo(cx, my + cp, cx + mw, my);
      ctx.stroke();

      // Blush
      if (s.blush > 0.05) {
        drawBlush(ctx, cx - r * 0.38, cy + r * 0.06, r, s.blush);
        drawBlush(ctx, cx + r * 0.38, cy + r * 0.06, r, s.blush);
      }

      // Sparkles
      if (s.sparkle > 0.1) {
        drawSparkles(ctx, cx, cy, r, s.sparkle, ts);
      }

      animRef.current = requestAnimationFrame(draw);
    }

    animRef.current = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animRef.current);
      clearTimeout(blinkTimer.current);
    };
  }, []);

  return (
    <div style={card}>
      <h3 style={{ color: '#4fc3f7', marginBottom: '1rem' }}>Face Preview</h3>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
        <canvas
          ref={canvasRef}
          style={{ borderRadius: '50%', boxShadow: `0 0 40px ${EMOTION_COLORS[emotion] || '#4fc3f7'}44` }}
        />
        <div style={{ textTransform: 'uppercase', letterSpacing: '0.12em', color: EMOTION_COLORS[emotion] || '#4fc3f7', fontSize: '1rem' }}>
          {emotion}
        </div>
      </div>
    </div>
  );
}

function drawEye(ctx, x, y, r, s, col) {
  const ew = r * 0.12;
  const eh = r * 0.12 * Math.max(s.eyeHeight, 0.02);
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.ellipse(x, y, ew, eh, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0a0a1a';
  ctx.beginPath();
  ctx.arc(x + ew * 0.1, y + eh * 0.05, ew * 0.4, 0, Math.PI * 2);
  ctx.fill();
  // brow
  const brow = y - eh - r * 0.03;
  ctx.strokeStyle = col;
  ctx.lineWidth   = 2;
  ctx.beginPath();
  ctx.moveTo(x - ew, brow + (s.browLeft  || 0) * 8);
  ctx.lineTo(x + ew, brow + (s.browRight || 0) * 8);
  ctx.stroke();
}

function drawBlush(ctx, x, y, r, alpha) {
  const R = r * 0.07;
  const g = ctx.createRadialGradient(x, y, 0, x, y, R);
  g.addColorStop(0, `rgba(255,150,150,${Math.min(alpha * 0.7, 0.7)})`);
  g.addColorStop(1, 'rgba(255,150,150,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, R, 0, Math.PI * 2);
  ctx.fill();
}

function drawSparkles(ctx, cx, cy, r, density, ts) {
  const count = Math.floor(density * 6);
  const t     = ts / 1000;
  ctx.fillStyle = '#fff176';
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + t * 0.8;
    const dist  = r * (0.6 + 0.18 * Math.sin(t * 2 + i));
    const sx    = cx + Math.cos(angle) * dist;
    const sy    = cy + Math.sin(angle) * dist;
    const size  = 2 + 2 * Math.abs(Math.sin(t + i));
    ctx.beginPath();
    ctx.arc(sx, sy, size, 0, Math.PI * 2);
    ctx.fill();
  }
}

const card = {
  background:   'rgba(255,255,255,0.04)',
  border:       '1px solid rgba(255,255,255,0.08)',
  borderRadius: '0.75rem',
  padding:      '1rem',
  display:      'flex',
  flexDirection: 'column',
};
