from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import json
import asyncio
from typing import List
import random

app = FastAPI(title="Nashik STFMS API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            await connection.send_text(message)

manager = ConnectionManager()

@app.get("/")
def read_root():
    return {"message": "Nashik STFMS Backend is running"}

@app.websocket("/ws/traffic")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            # Process incoming messages from the dashboard (like manual override toggles)
            try:
                parsed_data = json.loads(data)
                print(f"Received data: {parsed_data}")
                # Echo back an acknowledgement
                await manager.broadcast(json.dumps({"type": "ack", "message": "Command received by server"}))
            except json.JSONDecodeError:
                await manager.broadcast(json.dumps({"type": "info", "message": f"Server echo: {data}"}))
    except WebSocketDisconnect:
        manager.disconnect(websocket)

# Background task to simulate AI traffic alerts (placeholder for YOLOv8 & LSTM logic)
async def simulate_ai_alerts():
    locations = ["Bytco Chowk", "Nimani", "CBS", "Shalimar"]
    while True:
        await asyncio.sleep(15) # Simulate detecting a new alert every 15 seconds
        alert = {
            "type": "alert",
            "location": random.choice(locations),
            "severity": random.choice(["high", "medium", "low"]),
            "message": "AI YOLOv8 detected congestion",
            "timestamp": asyncio.get_event_loop().time()
        }
        await manager.broadcast(json.dumps(alert))

@app.on_event("startup")
async def startup_event():
    asyncio.create_task(simulate_ai_alerts())

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
