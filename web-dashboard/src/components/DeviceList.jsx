import React from 'react';

export default function DeviceList({ devices, selected, onSelect }) {
  return (
    <div style={card}>
      <h3 style={{ color: '#4fc3f7', marginBottom: '0.75rem' }}>Registered Devices</h3>
      {devices.length === 0 ? (
        <p style={{ opacity: 0.5, fontSize: '0.85rem' }}>No devices registered yet.</p>
      ) : (
        devices.map(d => (
          <div
            key={d.device_id}
            onClick={() => onSelect(d)}
            style={{
              ...deviceRow,
              background: selected?.device_id === d.device_id
                ? 'rgba(79,195,247,0.15)'
                : 'rgba(255,255,255,0.04)',
              borderColor: selected?.device_id === d.device_id
                ? '#4fc3f7'
                : 'rgba(255,255,255,0.08)',
            }}
          >
            <span style={{ fontWeight: 600 }}>{d.name || d.device_id}</span>
            <span style={{ opacity: 0.6, fontSize: '0.8rem' }}>{d.device_id}</span>
            {d.firmware && (
              <span style={tag}>fw {d.firmware}</span>
            )}
          </div>
        ))
      )}
    </div>
  );
}

const card = {
  background:   'rgba(255,255,255,0.04)',
  border:       '1px solid rgba(255,255,255,0.08)',
  borderRadius: '0.75rem',
  padding:      '1rem',
};

const deviceRow = {
  display:        'flex',
  flexWrap:       'wrap',
  alignItems:     'center',
  gap:            '0.5rem',
  padding:        '0.5rem 0.75rem',
  borderRadius:   '0.5rem',
  border:         '1px solid',
  marginBottom:   '0.4rem',
  cursor:         'pointer',
  transition:     'background 0.2s, border-color 0.2s',
};

const tag = {
  background:   'rgba(79,195,247,0.15)',
  borderRadius: '1rem',
  padding:      '0.1rem 0.5rem',
  fontSize:     '0.75rem',
  color:        '#4fc3f7',
};
