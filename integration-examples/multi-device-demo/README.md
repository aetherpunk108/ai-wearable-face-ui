# Multi-Device Demo

Control multiple ESP32 wearables simultaneously from a single browser dashboard.

## Setup

```bash
pip install fastapi uvicorn
uvicorn app:app --reload --port 8083
```

Open **http://localhost:8083**. Connect wearables to:
```
ws://your-server-ip:8083/ws/device/{device_id}
```

Click any emotion button to broadcast to all connected devices at once,
or use `POST /emit` with a `device_ids` list to target specific wearables.
