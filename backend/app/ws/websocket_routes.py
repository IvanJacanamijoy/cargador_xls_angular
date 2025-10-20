from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from app.ws.ws_manager import ConnectionManager  # ← corregido

router = APIRouter()
ws_manager = ConnectionManager()

@router.websocket("/ws/progress/{batch_id}")
async def websocket_progress(websocket: WebSocket, batch_id: str):
    await ws_manager.connect(batch_id, websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        ws_manager.disconnect(batch_id, websocket)
