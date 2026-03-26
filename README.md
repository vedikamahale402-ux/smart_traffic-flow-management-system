# Nashik Smart Traffic Flow Management System (STFMS)

## Project Overview
The Nashik Smart Traffic Flow Management System (STFMS) is a modernized, full-stack web application developed for the Nashik Municipal Corporation (NMC). It integrates AI/ML technologies (YOLOv8 & LSTM) with real-time web sockets to monitor, predict, and manage city traffic flows, especially in preparation for the upcoming Kumbh Mela 2027.

## Key Features
- **Admin Dashboard**: Centralized control for user management and system health monitoring (YOLOv8/LSTM nodes).
- **Police Command Center**: Real-time traffic map focusing on Nashik hotspots, live simulated CCTV feeds, AI-driven congestion alerts, and manual signal override controls.
- **Public Portal**: Citizen-facing live traffic tracking, Kumbh 2027 construction updates, issue reporting, and an AI Chatbot for Motor Vehicle Act queries.

## Tech Stack
- **Frontend**: Custom HTML5, CSS3 (Modern Dark Theme), Vanilla JavaScript, Leaflet.js
- **Backend**: Python, FastAPI, WebSockets (for live dashboard updates)
- **Database / Sync**: Supabase (PostgreSQL) - *Prepared for integration*
- **AI/ML Sandbox**: Python placeholder scripts for YOLOv8 (Vehicle Detection) and LSTM (Congestion Prediction)

## Setup & Run Instructions
1. **Requirements**: Python 3.9+
2. **Install Backend Dependencies**:
   ```bash
   cd backend
   pip install -r requirements.txt
   ```
3. **Start the FastAPI Server**:
   ```bash
   cd backend
   uvicorn main:app --reload
   ```
4. **Launch Frontend**:
   Simply open `frontend/index.html` in your web browser. The frontend will automatically connect to the local WebSocket server at `ws://localhost:8000/ws/traffic` to stream simulated AI anomalies and dashboard metrics.

## Future Scope (Diploma Black Book)
This project is built with scalability in mind. Phase 2 (documented in `frontend/future_scope.html`) includes V2X communication, Green Corridors for NMC ambulances, integration with the Nashik Ring Road project, and ANPR implementation for automatic challans.
