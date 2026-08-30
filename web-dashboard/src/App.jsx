import React, { useState, useEffect, useRef } from 'react';
import DeviceList    from './components/DeviceList.jsx';
import FaceViewer    from './components/FaceViewer.jsx';
import ChatInterface from './components/ChatInterface.jsx';

const API_BASE = import.meta.env.VITE_API_URL || '';

export default function App() {
  const [devices,       setDevices]       = useState([]);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [emotion,       setEmotion]       = useState('neutral');

  /* Poll device list every 5 s */
  useEffect(() => {
    const fetchDevices = async () => {
      try {
        const r = await fetch(`${API_BASE}/api/devices/`);
        const d = await r.json();
        setDevices(d.devices || []);
      } catch {
        /* server may not be running in dev */
      }
    };
    fetchDevices();
    const id = setInterval(fetchDevices, 5000);
    return () => clearInterval(id);
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', padding: '1.5rem', gap: '1.5rem' }}>
      <header style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <h1 style={{ fontSize: '1.4rem', color: '#4fc3f7' }}>🤖 AI Wearable Dashboard</h1>
        <span style={{ opacity: 0.6, fontSize: '0.85rem' }}>
          {devices.length} device{devices.length !== 1 ? 's' : ''} registered
        </span>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', flex: 1 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <DeviceList
            devices={devices}
            selected={selectedDevice}
            onSelect={setSelectedDevice}
          />
          <ChatInterface
            deviceId={selectedDevice?.device_id}
            onEmotion={setEmotion}
          />
        </div>
        <FaceViewer emotion={emotion} />
      </div>
    </div>
  );
}
