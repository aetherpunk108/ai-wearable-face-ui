import React, { useState } from 'react';

const EMOTIONS = [
  'neutral','happy','sad','angry','surprised','love','confused',
  'sleepy','excited','wink','playful','scared','bored','proud','embarrassed','thinking',
];

const API_BASE = import.meta.env.VITE_API_URL || '';

export default function ChatInterface({ deviceId, onEmotion }) {
  const [input,    setInput]    = useState('');
  const [provider, setProvider] = useState('openai');
  const [result,   setResult]   = useState(null);
  const [loading,  setLoading]  = useState(false);

  const ENDPOINTS = {
    openai: '/api/llm/openai/chat',
    gemini: '/api/llm/gemini/chat',
    claude: '/api/llm/claude/chat',
  };

  async function sendMessage() {
    const msg = input.trim();
    if (!msg || loading) return;
    setLoading(true);
    try {
      const r = await fetch(`${API_BASE}${ENDPOINTS[provider]}`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ message: msg, device_id: deviceId }),
      });
      const d = await r.json();
      setResult(d);
      if (d.emotion) onEmotion(d.emotion);
    } catch (err) {
      setResult({ error: err.message });
    } finally {
      setLoading(false);
    }
  }

  function triggerEmotion(em) {
    onEmotion(em);
    if (deviceId) {
      fetch(`${API_BASE}/api/devices/${deviceId}/emotion`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ emotion: em, intensity: 70, smooth: true }),
      }).catch(() => {});
    }
  }

  return (
    <div style={card}>
      <h3 style={{ color: '#4fc3f7', marginBottom: '0.75rem' }}>Chat Interface</h3>

      {/* Provider selector */}
      <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.75rem' }}>
        {['openai', 'gemini', 'claude'].map(p => (
          <button
            key={p}
            onClick={() => setProvider(p)}
            style={{
              background: provider === p ? '#4fc3f7' : 'rgba(255,255,255,0.07)',
              color:      provider === p ? '#0a0a1a' : '#e0e0ff',
              padding:    '0.3rem 0.75rem',
            }}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Message input */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && sendMessage()}
          placeholder={`Ask ${provider} something…`}
          disabled={loading}
          style={inputStyle}
        />
        <button onClick={sendMessage} disabled={loading}
          style={{ background: '#4fc3f7', color: '#0a0a1a', fontWeight: 700, minWidth: 70 }}>
          {loading ? '…' : 'Send'}
        </button>
      </div>

      {/* Result */}
      {result && !result.error && (
        <div style={resultBox}>
          <div style={{ opacity: 0.7, fontSize: '0.8rem', marginBottom: '0.25rem' }}>
            Emotion: <strong style={{ color: '#4fc3f7' }}>{result.emotion}</strong>
            {' '}| Intensity: {result.intensity}
            {' '}| Confidence: {(result.confidence * 100).toFixed(0)}%
          </div>
          <div style={{ fontSize: '0.85rem', lineHeight: 1.5, opacity: 0.9 }}>
            {result.reply}
          </div>
        </div>
      )}
      {result?.error && (
        <div style={{ ...resultBox, borderColor: '#ef5350', color: '#ef9a9a' }}>
          Error: {result.error}
        </div>
      )}

      {/* Quick emotion buttons */}
      {deviceId && (
        <>
          <h3 style={{ color: '#4fc3f7', margin: '0.75rem 0 0.5rem' }}>Quick Send to Device</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
            {EMOTIONS.map(em => (
              <button key={em} onClick={() => triggerEmotion(em)}
                style={{ background: 'rgba(255,255,255,0.07)', color: '#e0e0ff', fontSize: '0.8rem', padding: '0.25rem 0.6rem' }}>
                {em}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

const card = {
  background:   'rgba(255,255,255,0.04)',
  border:       '1px solid rgba(255,255,255,0.08)',
  borderRadius: '0.75rem',
  padding:      '1rem',
  display:      'flex',
  flexDirection: 'column',
  gap:          '0',
};

const inputStyle = {
  flex:         1,
  background:   'rgba(0,0,0,0.3)',
  border:       '1px solid rgba(255,255,255,0.12)',
  borderRadius: '0.4rem',
  color:        '#e0e0ff',
  fontSize:     '0.9rem',
  padding:      '0.4rem 0.7rem',
  outline:      'none',
};

const resultBox = {
  background:   'rgba(0,0,0,0.25)',
  border:       '1px solid rgba(255,255,255,0.08)',
  borderRadius: '0.5rem',
  padding:      '0.6rem 0.75rem',
  marginBottom: '0.5rem',
};
