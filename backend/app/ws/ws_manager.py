from typing import Dict, List
from fastapi import WebSocket

class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, List[WebSocket]] = {}

    async def connect(self, batch_id: str, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.setdefault(batch_id, []).append(websocket)

    def disconnect(self, batch_id: str, websocket: WebSocket):
        if batch_id in self.active_connections:
            self.active_connections[batch_id].remove(websocket)
            if not self.active_connections[batch_id]:
                del self.active_connections[batch_id]

    async def broadcast(self, batch_id: str, message: dict):
        for ws in self.active_connections.get(batch_id, []):
            try:
                await ws.send_json(message)
            except Exception:
                self.disconnect(batch_id, ws)
