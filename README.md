# Chain of Life - Hackathon Prototype

## Overview
Software-only prototype demonstrating crash detection → AI triage → volunteer mobilization → ambulance routing → traffic preemption visualization.

## Tech Stack
- **Frontend**: React + Vite, socket.io-client, Leaflet maps
- **Backend**: Node.js, Express, socket.io
- **Routing**: OSRM (free, open-source)
- **AI Triage**: OpenAI API (with mock fallback)

## Setup Instructions

### Prerequisites
- Node.js 18+ and npm installed
- OpenAI API key (optional - system falls back to mock)

### Backend Setup
```bash
cd backend
npm install
# Optional: Set OpenAI API key
# export OPENAI_API_KEY=your_key_here  (Linux/Mac)
# set OPENAI_API_KEY=your_key_here     (Windows CMD)
# $env:OPENAI_API_KEY="your_key_here"  (Windows PowerShell)
npm start
```
Backend runs on http://localhost:3001

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on http://localhost:5173

## Demo Script (10 Steps)

### Step 1: Start Services
- Terminal 1: `cd backend && npm start`
- Terminal 2: `cd frontend && npm run dev`
- Open http://localhost:5173/dashboard in your main browser

### Step 2: Open Volunteer Clients
- Open 3 new browser tabs to http://localhost:5173/volunteer?id=V001
- Change IDs to V002, V003 for other tabs
- Position tabs side-by-side with dashboard

### Step 3: Simulate Crash Event
- Click "Simulate Crash" button on dashboard
- Watch triage JSON appear in the Triage Result panel
- Note severity, confidence, and recommended actions

### Step 4: Volunteer Notification
- All 3 volunteer tabs receive notification simultaneously
- Notification shows incident location and details
- Browser alert sound plays (if enabled)

### Step 5: Volunteer Acceptance
- Click "I'm Coming" in Volunteer V001 tab
- Dashboard updates to show V001 status as "en_route"
- ETA countdown begins

### Step 6: CPR Instructions (TTS)
- Dashboard shows "CPR Instructions" panel
- Text-to-Speech guidance begins (if browser supports)
- Instructions: "Begin chest compressions..."

### Step 7: Request Priority/Ambulance
- Click "Request Priority" button on dashboard
- Backend calculates optimal route from hospital to incident
- Route polyline appears on map

### Step 8: Traffic Preemption Animation
- Traffic lights along route animate:
  - Red → Yellow → Green for ambulance path
  - Cross traffic stays red
- Multiple intersections update in sequence
- Watch console for `preempt` event logs

### Step 9: Ambulance Animation
- Ambulance icon appears at route start (hospital)
- Smoothly animates along polyline
- Progress bar shows % completion
- ETA updates every second with priority reduction

### Step 10: Incident Resolution
- Ambulance reaches destination (100% progress)
- Dashboard shows "Ambulance Arrived" status
- All traffic lights return to normal cycle
- Volunteer status updates to "completed"

## Architecture

### Backend (Port 3001)
- `index.js` - Express server + socket.io setup
- `orchestrator.js` - LLM triage logic + routing integration
- `routes.js` - REST API endpoints

### Frontend (Port 5173)
- `App.jsx` - Main routing and socket.io context
- `pages/Dashboard.jsx` - Command center with map + controls
- `pages/Volunteer.jsx` - Mobile volunteer client view
- `components/TrafficLight.jsx` - Intersection signal visualization
- `components/AmbulanceAnimator.jsx` - Vehicle movement animation
- `components/MapView.jsx` - Leaflet map integration

### Socket.io Events
- **Server → Client**:
  - `triage_result` - AI analysis complete
  - `notify_volunteer` - Alert nearby volunteers
  - `volunteer_update` - Status change from volunteer
  - `preempt` - Traffic signal override command
  - `ambulance_position` - Vehicle location update

- **Client → Server**:
  - `volunteer_accept` - Volunteer responding
  - `request_ambulance` - Dispatch ambulance

## API Endpoints

### POST /api/simulate-crash
Simulate crash detection event
```json
{
  "sensorData": {
    "accelDelta": 45.2,
    "durationMs": 1200,
    "audioTranscript": "loud crash sound detected"
  },
  "location": { "lat": 40.7128, "lng": -74.006 }
}
```

### POST /api/orchestrate
Internal triage orchestration (called by simulate-crash)

### GET /api/route
Calculate ambulance route
```
?from=40.7128,-74.006&to=40.7580,-73.9855
```

## Testing
- All socket events logged to browser console
- Backend logs show LLM calls and routing decisions
- Network tab shows REST API calls

## Production Notes
- Mock triage used if OPENAI_API_KEY not set
- OSRM uses public demo server (add your own for production)
- No authentication (prototype only)
- Socket.io in development mode (no SSL)
