# Nashik STFMS System Architecture

## Overview
The Nashik Smart Traffic Flow Management System (STFMS) utilizes a decoupled, real-time architecture tailored for high-performance traffic monitoring. It bridges AI edge-node detection (YOLOv8 & LSTM) with a secure, real-time database layer (Supabase), pushing live updates to a responsive frontend (Leaflet.js + Vanilla JS).

## Data Flow Pipeline
1. **AI Detection Layer (Python/YOLOv8 & LSTM)**: 
   - Processes CCTV feeds at intersections (e.g., Dwarka Circle).
   - Identifies vehicle density, average speed, and incidents (accidents, wrong-way driving).
   - Computes a `congestion_level` (Green, Yellow, Red) and predicts 15-30min future bottlenecks using LSTM models.
2. **Backend Database & Sync (Supabase PostgreSQL)**:
   - Telemetry data is written to `Traffic_Flows` and `Violations`.
   - `E_Challans` are securely managed for police execution.
   - Supabase Realtime (WebSockets) listens to `INSERT`/`UPDATE` transactions.
3. **Frontend Presentation & Smart Routing (JS/Leaflet.js)**:
   - Dynamic map updates using A* / Dijkstra shortest-path algorithms weighted by live traffic density.
   - Fluid responsive Mobile-First UI using clamp() typography and Bento Grids.

## Security & Access Control
- **Role-Based Access Control (RBAC)**: Users hold explicit roles (`public`, `police`, `admin`).
- **Row Level Security (RLS)**: PostgreSQL mathematically restricts data arrays. A public user cannot query `E_Challans` or `Police_Private_Feeds`.
