# Chain of Life - Project Structure

## Directory Tree

```
chainof/
├── README.md                          # Main documentation with setup & demo script
├── .gitignore                        # Git ignore file
│
├── backend/                          # Node.js Express Backend
│   ├── package.json                  # Backend dependencies
│   ├── index.js                      # Main server with Express + Socket.io setup
│   ├── orchestrator.js              # AI triage (OpenAI/mock) + routing logic
│   └── routes.js                     # REST API endpoints
│
└── frontend/                         # React Frontend
    ├── package.json                  # Frontend dependencies
    ├── vite.config.js               # Vite configuration
    ├── index.html                   # HTML entry point
    │
    └── src/
        ├── main.jsx                  # React entry point
        ├── App.jsx                   # Main app with routing & socket context
        ├── index.css                 # Global styles
        │
        ├── components/               # Reusable components
        │   ├── TrafficLight.jsx      # Traffic signal visualization
        │   ├── TrafficLight.css      # Traffic light styles
        │   └── AmbulanceAnimator.jsx # Ambulance movement animation
        │
        └── pages/                    # Page components
            ├── Dashboard.jsx         # Command center dashboard
            ├── Dashboard.css         # Dashboard styles
            ├── Volunteer.jsx         # Volunteer mobile view
            └── Volunteer.css         # Volunteer styles
```

## File Descriptions

### Backend Files

**index.js** (86 lines)
- Express server initialization
- Socket.io setup with CORS
- Event listeners: `volunteer_accept`, `request_ambulance`
- Health check endpoint

**orchestrator.js** (239 lines)
- `mockTriage()` - Fallback triage logic
- `llmTriage()` - OpenAI API integration
- `getRoute()` - OSRM routing API calls
- `dispatchAmbulance()` - Route calculation + preemption + animation

**routes.js** (181 lines)
- `POST /api/simulate-crash` - Crash simulation endpoint
- `POST /api/orchestrate` - Manual triage trigger
- `GET /api/route` - Route calculation
- `GET /api/volunteers` - Volunteer list (mock data)

### Frontend Files

**App.jsx** (81 lines)
- React Router setup (Dashboard, Volunteer routes)
- Socket.io connection management
- SocketContext provider for global socket access

**Dashboard.jsx** (384 lines)
- Map with Leaflet/React-Leaflet
- Crash simulation button
- Triage result display
- Volunteer status tracking
- Traffic light grid
- Ambulance animation
- CPR instructions with TTS
- Socket event handlers for all real-time updates

**Volunteer.jsx** (228 lines)
- Mobile-friendly volunteer view
- Notification listener
- Accept incident functionality
- ETA countdown timer
- Browser notifications + audio alerts
- Skills display

**TrafficLight.jsx** (45 lines)
- Traffic signal component
- Red → Yellow → Green animation
- Preemption state handling
- Visual glow effects

**AmbulanceAnimator.jsx** (58 lines)
- Custom ambulance marker icon
- Map pan-to-follow logic
- Progress and ETA display

## JSON Schemas

### Triage Result Schema
```json
{
  "incidentId": "string",
  "severity": "low|medium|high",
  "confidence": 0.0-1.0,
  "actions": ["notify_volunteers", "show_AED", "request_ambulance"],
  "sensorSummary": {
    "accelDelta": number,
    "durationMs": number,
    "audioTranscript": "string"
  }
}
```

### Preempt Message Schema
```json
{
  "intersectionId": "string",
  "routeId": "string",
  "windowStart": "ISO8601",
  "windowEnd": "ISO8601",
  "maxOverrideSeconds": number,
  "safety": {
    "failSafeToRed": boolean,
    "minRedDuration": number
  },
  "signature": "string (optional)"
}
```

## Socket.io Events

### Server → Client
- `triage_result` - AI analysis complete
- `notify_volunteer` - Alert volunteers
- `volunteer_update` - Volunteer status change
- `preempt` - Traffic signal override
- `ambulance_position` - Vehicle location update

### Client → Server
- `volunteer_accept` - Volunteer responding
- `request_ambulance` - Dispatch ambulance

## API Endpoints

### POST /api/simulate-crash
Triggers crash detection → triage → volunteer notification
```json
Request:
{
  "sensorData": {
    "accelDelta": 45.2,
    "durationMs": 1200,
    "audioTranscript": "loud crash"
  },
  "location": { "lat": 40.7128, "lng": -74.006 }
}

Response:
{
  "success": true,
  "incidentId": "INC_1234567890",
  "triage": { ... }
}
```

### GET /api/route?from=lat,lng&to=lat,lng
Calculates ambulance route using OSRM

### POST /api/orchestrate
Manual triage trigger (internal use)

### GET /api/volunteers
Returns mock volunteer list

## Technology Stack

### Backend
- **Node.js** - Runtime
- **Express** - Web framework
- **Socket.io** - Real-time communication
- **Axios** - HTTP client for OSRM
- **OpenAI SDK** - AI triage (optional)

### Frontend
- **React 18** - UI framework
- **Vite** - Build tool
- **React Router** - Routing
- **Socket.io Client** - Real-time events
- **Leaflet** - Maps
- **React-Leaflet** - React map bindings

### External Services
- **OSRM** - Free routing (http://router.project-osrm.org)
- **OpenAI API** - LLM triage (optional, falls back to mock)

## Environment Variables

### Backend (Optional)
```bash
OPENAI_API_KEY=sk-...  # OpenAI API key (optional)
PORT=3001              # Server port (default: 3001)
```

## Installation Commands

### Backend
```bash
cd backend
npm install
npm start
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Demo Flow

1. **Start Backend** → Server on :3001
2. **Start Frontend** → App on :5173
3. **Open Dashboard** → http://localhost:5173/dashboard
4. **Open 3 Volunteer Tabs** → ?id=V001, V002, V003
5. **Click "Simulate Crash"** → Triage appears
6. **Volunteers Get Notified** → All 3 tabs receive alert
7. **V001 Clicks "I'm Coming"** → Dashboard shows status
8. **Click "Request Priority"** → Route calculated
9. **Traffic Lights Animate** → Red → Yellow → Green
10. **Ambulance Moves** → Progress bar + ETA updates

## Features Implemented

✅ Crash simulation with sensor data  
✅ AI triage (OpenAI + mock fallback)  
✅ Real-time volunteer notifications  
✅ Volunteer acceptance tracking  
✅ CPR instructions with TTS  
✅ Ambulance routing (OSRM)  
✅ Traffic preemption signals  
✅ Animated traffic lights  
✅ Ambulance movement animation  
✅ Map visualization (Leaflet)  
✅ Mobile-friendly volunteer view  
✅ Socket.io real-time events  
✅ JSON schema validation  
✅ Browser notifications  
✅ Audio alerts  

## Browser Compatibility

- Chrome/Edge: ✅ Full support
- Firefox: ✅ Full support
- Safari: ✅ Full support (may need permissions for TTS)
- Mobile browsers: ✅ Volunteer page optimized

## Performance Notes

- Socket.io handles 100+ concurrent connections
- Leaflet map efficiently renders 100+ markers
- Ambulance animation: 100 steps over route duration
- Traffic light transitions: 3-second sequences
- TTS instructions: Queued, non-blocking

## Security (Production TODOs)

⚠️ No authentication (prototype only)  
⚠️ CORS open to localhost  
⚠️ Socket.io in development mode  
⚠️ No input validation  
⚠️ API keys in environment (use secrets manager)  

For production:
- Add JWT authentication
- Implement rate limiting
- Validate all inputs
- Use HTTPS/WSS
- Add logging & monitoring
- Implement data persistence
