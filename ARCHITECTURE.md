# Chain of Life - System Architecture

## High-Level System Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND (React)                         │
│                     http://localhost:5173                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────┐ │
│  │   Dashboard      │  │  Volunteer View  │  │ Volunteer V2 │ │
│  │   (Main View)    │  │     (V001)       │  │   (V002)     │ │
│  ├──────────────────┤  ├──────────────────┤  ├──────────────┤ │
│  │ • Map            │  │ • Notifications  │  │ • Alerts     │ │
│  │ • Triage Display │  │ • Accept Button  │  │ • Status     │ │
│  │ • Traffic Lights │  │ • ETA Countdown  │  │ • ETA Timer  │ │
│  │ • Ambulance      │  │ • Skills Badges  │  │              │ │
│  │ • Volunteers     │  │ • Audio Alert    │  │              │ │
│  └──────────────────┘  └──────────────────┘  └──────────────┘ │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              Socket.io Client Connection                  │  │
│  │  Events: triage_result, notify_volunteer, preempt, etc.  │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ WebSocket (Socket.io)
                             │ HTTP (REST API)
                             │
┌────────────────────────────▼────────────────────────────────────┐
│                    BACKEND (Node.js/Express)                     │
│                     http://localhost:3001                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                    index.js (Server)                      │  │
│  │  • Express HTTP Server                                    │  │
│  │  • Socket.io WebSocket Server                             │  │
│  │  • Event Listeners: volunteer_accept, request_ambulance   │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                   routes.js (REST API)                    │  │
│  │  • POST /api/simulate-crash                               │  │
│  │  • POST /api/orchestrate                                  │  │
│  │  • GET  /api/route                                        │  │
│  │  • GET  /api/volunteers                                   │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              orchestrator.js (AI & Routing)               │  │
│  │  • llmTriage() - OpenAI API / Mock Fallback               │  │
│  │  • getRoute() - OSRM Routing API                          │  │
│  │  • dispatchAmbulance() - Preemption + Animation           │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
└────────────┬────────────────────────────────┬──────────────────┘
             │                                │
             │                                │
             ▼                                ▼
┌────────────────────────┐      ┌────────────────────────┐
│    OpenAI API          │      │     OSRM Routing       │
│  (AI Triage)           │      │  (Route Calculation)   │
│                        │      │                        │
│ • GPT-3.5-turbo        │      │ • Public Server        │
│ • Severity Analysis    │      │ • Polyline Geometry    │
│ • Confidence Scoring   │      │ • Step-by-Step Turns   │
│ • Action Recomm.       │      │ • Distance/Duration    │
└────────────────────────┘      └────────────────────────┘
```

---

## Data Flow Diagram

### Scenario 1: Crash Detection → Triage

```
┌──────────┐
│  User    │ Clicks "Simulate Crash"
└────┬─────┘
     │
     ▼
┌─────────────────────────────────────────────────┐
│  Dashboard (React)                              │
│  • Sends sensor data + location                 │
└────┬────────────────────────────────────────────┘
     │
     │ POST /api/simulate-crash
     ▼
┌─────────────────────────────────────────────────┐
│  Backend: routes.js                             │
│  • Generates incidentId                         │
│  • Calls orchestrator.llmTriage()               │
└────┬────────────────────────────────────────────┘
     │
     ▼
┌─────────────────────────────────────────────────┐
│  Backend: orchestrator.js                       │
│  • Check OPENAI_API_KEY                         │
│  • If set: Call OpenAI API                      │
│  • Else: Use mockTriage()                       │
│  • Returns: {severity, confidence, actions}     │
└────┬────────────────────────────────────────────┘
     │
     ▼
┌─────────────────────────────────────────────────┐
│  Backend: routes.js                             │
│  • Emit Socket.io: "triage_result"              │
│  • Emit Socket.io: "notify_volunteer" x3        │
└────┬────────────────────────────────────────────┘
     │
     │ WebSocket Events
     ▼
┌─────────────────────────────────────────────────┐
│  Frontend: All Connected Clients                │
│  • Dashboard: Display triage JSON               │
│  • Volunteers: Show notification cards          │
│  • Audio: Play alert sound                      │
└─────────────────────────────────────────────────┘
```

---

### Scenario 2: Volunteer Acceptance

```
┌──────────┐
│Volunteer │ Clicks "I'm Coming"
└────┬─────┘
     │
     ▼
┌─────────────────────────────────────────────────┐
│  Volunteer Page (React)                         │
│  • Emit Socket: "volunteer_accept"              │
│  • Data: {volunteerId, incidentId, eta}         │
└────┬────────────────────────────────────────────┘
     │
     │ WebSocket Event
     ▼
┌─────────────────────────────────────────────────┐
│  Backend: index.js (Socket Listener)            │
│  • Receives volunteer_accept event              │
│  • Emit Socket: "volunteer_update"              │
│  • Data: {volunteerId, status:"en_route", eta}  │
└────┬────────────────────────────────────────────┘
     │
     │ WebSocket Broadcast
     ▼
┌─────────────────────────────────────────────────┐
│  Frontend: All Clients                          │
│  • Dashboard: Update volunteer panel            │
│  • Volunteer Page: Show ETA countdown           │
└─────────────────────────────────────────────────┘
```

---

### Scenario 3: Ambulance Dispatch + Traffic Preemption

```
┌──────────┐
│  User    │ Clicks "Request Priority"
└────┬─────┘
     │
     ▼
┌─────────────────────────────────────────────────┐
│  Dashboard (React)                              │
│  • Emit Socket: "request_ambulance"             │
│  • Data: {incidentId, from, to}                 │
└────┬────────────────────────────────────────────┘
     │
     │ WebSocket Event
     ▼
┌─────────────────────────────────────────────────┐
│  Backend: index.js (Socket Listener)            │
│  • Receives request_ambulance                   │
│  • Calls orchestrator.dispatchAmbulance()       │
└────┬────────────────────────────────────────────┘
     │
     ▼
┌─────────────────────────────────────────────────┐
│  Backend: orchestrator.js                       │
│  • Calls getRoute(from, to)                     │
└────┬────────────────────────────────────────────┘
     │
     │ HTTP Request
     ▼
┌─────────────────────────────────────────────────┐
│  OSRM Routing API                               │
│  • Returns: polyline, distance, duration        │
│  • Returns: step-by-step instructions           │
└────┬────────────────────────────────────────────┘
     │
     ▼
┌─────────────────────────────────────────────────┐
│  Backend: orchestrator.js                       │
│  • Extract intersections from route             │
│  • For each intersection:                       │
│    - Generate preempt message (JSON)            │
│    - Emit Socket: "preempt"                     │
│  • Animate ambulance:                           │
│    - 100 steps along polyline                   │
│    - Emit Socket: "ambulance_position" x100     │
└────┬────────────────────────────────────────────┘
     │
     │ WebSocket Events (streaming)
     ▼
┌─────────────────────────────────────────────────┐
│  Frontend: Dashboard                            │
│  • Receive "preempt" events                     │
│    → Traffic lights animate (red→yellow→green)  │
│  • Receive "ambulance_position" events          │
│    → Update ambulance marker on map             │
│    → Update progress bar                        │
│    → Pan map to follow ambulance                │
└─────────────────────────────────────────────────┘
```

---

## Component Interaction Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                          App.jsx                                 │
│  • Creates Socket.io connection                                 │
│  • Provides SocketContext to all components                     │
│  • React Router setup                                           │
└─────────────────────┬───────────────────────────────────────────┘
                      │
        ┌─────────────┴──────────────┐
        │                            │
        ▼                            ▼
┌──────────────────┐        ┌──────────────────┐
│  Dashboard.jsx   │        │  Volunteer.jsx   │
├──────────────────┤        ├──────────────────┤
│ • Map (Leaflet)  │        │ • Notifications  │
│ • Triage Display │        │ • Accept Button  │
│ • Volunteers     │        │ • ETA Timer      │
│ • Controls       │        │ • Skills         │
└────────┬─────────┘        └──────────────────┘
         │
         │ Renders child components:
         │
    ┌────┴────────────────┐
    │                     │
    ▼                     ▼
┌─────────────────┐  ┌─────────────────────┐
│ TrafficLight    │  │ AmbulanceAnimator   │
│                 │  │                     │
│ • Red light     │  │ • Marker icon       │
│ • Yellow light  │  │ • Position update   │
│ • Green light   │  │ • Popup info        │
│ • Preempt glow  │  │ • Map pan           │
└─────────────────┘  └─────────────────────┘
```

---

## State Management Flow

```
Socket Event → Dashboard State Update → Re-render Components

Example: Traffic Preemption

1. Backend emits: socket.emit('preempt', {intersectionId: 'INT_1', ...})

2. Dashboard receives: socket.on('preempt', (data) => { ... })

3. State update: setPreemptedIntersections(prev => new Set([...prev, data.intersectionId]))

4. Re-render: TrafficLight components with preemptActive={true}

5. Component effect: useEffect(() => { if (preemptActive) { animate() } })

6. Animation: red (1s) → yellow (1s) → green (3s) → red

7. Cleanup: After 5s, remove from preemptedIntersections
```

---

## File Dependency Graph

```
backend/index.js
├── requires: backend/routes.js
│   └── requires: backend/orchestrator.js
│       ├── requires: axios (OSRM)
│       └── requires: openai (AI triage)
└── requires: socket.io

frontend/src/main.jsx
└── requires: frontend/src/App.jsx
    ├── requires: react-router-dom
    ├── requires: socket.io-client
    ├── requires: frontend/src/pages/Dashboard.jsx
    │   ├── requires: react-leaflet
    │   ├── requires: frontend/src/components/TrafficLight.jsx
    │   └── requires: frontend/src/components/AmbulanceAnimator.jsx
    └── requires: frontend/src/pages/Volunteer.jsx
```

---

## Socket.io Event Flow

```
Event Name              Direction    Payload                     Handler
─────────────────────────────────────────────────────────────────────────
triage_result          Server→Client  TriageResult JSON          Dashboard, Volunteer
notify_volunteer       Server→Client  NotificationData           Volunteer pages
volunteer_update       Server→Client  VolunteerStatus            Dashboard
preempt                Server→Client  PreemptMessage JSON        Dashboard → TrafficLight
ambulance_position     Server→Client  {lat, lng, progressPct}    Dashboard → AmbulanceAnimator

volunteer_accept       Client→Server  {volunteerId, incidentId}  index.js → emit volunteer_update
request_ambulance      Client→Server  {incidentId, from, to}     index.js → dispatchAmbulance()
```

---

## API Request/Response Flow

```
POST /api/simulate-crash
Request:
{
  "sensorData": {
    "accelDelta": 45.2,
    "durationMs": 1200,
    "audioTranscript": "crash detected"
  },
  "location": {"lat": 40.7128, "lng": -74.006}
}

Response:
{
  "success": true,
  "incidentId": "INC_1731456789123",
  "triage": {
    "incidentId": "INC_1731456789123",
    "severity": "high",
    "confidence": 0.92,
    "actions": ["notify_volunteers", "request_ambulance", "show_AED"],
    "sensorSummary": {...}
  }
}

Side Effects:
• Socket emit: triage_result (to all clients)
• Socket emit: notify_volunteer (to all volunteers)
```

---

## Animation Timeline

```
Time    Event                           Visual Effect
─────────────────────────────────────────────────────────────
0s      User clicks "Request Priority"  Button disabled
1s      Route calculated (OSRM)         Blue polyline appears
2s      Intersections detected          Gray markers appear
3s      Preempt signal #1               INT_0 → red
4s      Preempt signal #1               INT_0 → yellow
5s      Preempt signal #1               INT_0 → green
5s      Ambulance starts                Red icon at hospital
10s     Preempt signal #2               INT_1 → red→yellow→green
15s     Ambulance 25% progress          Icon moves, bar fills
20s     Preempt signal #3               INT_2 → red→yellow→green
30s     Ambulance 50% progress          Map pans to follow
45s     Ambulance 75% progress          ETA updates
60s     Ambulance 100% arrived          Icon at destination
```

---

## Technology Stack Layers

```
┌─────────────────────────────────────────────┐
│           User Interface Layer              │
│  React Components + CSS Animations          │
└────────────────┬────────────────────────────┘
                 │
┌────────────────▼────────────────────────────┐
│         Application Logic Layer             │
│  React Hooks, State Management, Routing     │
└────────────────┬────────────────────────────┘
                 │
┌────────────────▼────────────────────────────┐
│      Real-Time Communication Layer          │
│  Socket.io Client (WebSocket)               │
└────────────────┬────────────────────────────┘
                 │
┌────────────────▼────────────────────────────┐
│          Network Transport Layer            │
│  HTTP/HTTPS (REST), WebSocket (Socket.io)   │
└────────────────┬────────────────────────────┘
                 │
┌────────────────▼────────────────────────────┐
│         Backend Application Layer           │
│  Express.js Routes, Socket.io Server        │
└────────────────┬────────────────────────────┘
                 │
┌────────────────▼────────────────────────────┐
│         Business Logic Layer                │
│  Orchestrator (Triage + Routing)            │
└────────────────┬────────────────────────────┘
                 │
         ┌───────┴────────┐
         ▼                ▼
┌─────────────────┐  ┌────────────────┐
│  External APIs  │  │  Data Layer    │
│  • OpenAI       │  │  • Mock JSON   │
│  • OSRM         │  │  • In-memory   │
└─────────────────┘  └────────────────┘
```

---

## Deployment Architecture (Production)

```
┌─────────────────────────────────────────────────────────────┐
│                        Load Balancer                         │
│                    (AWS ALB / Nginx)                         │
└──────────────┬──────────────────────────────────────────────┘
               │
       ┌───────┴────────┐
       ▼                ▼
┌─────────────┐   ┌─────────────┐   ┌─────────────┐
│  Frontend   │   │  Frontend   │   │  Frontend   │
│   (Vercel)  │   │   (Vercel)  │   │   (Vercel)  │
│  CDN Edge   │   │  CDN Edge   │   │  CDN Edge   │
└─────────────┘   └─────────────┘   └─────────────┘

       │                │                │
       └────────────────┴────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                   Backend Load Balancer                      │
└──────────────┬──────────────────────────────────────────────┘
               │
       ┌───────┴────────┬────────────────┐
       ▼                ▼                ▼
┌─────────────┐   ┌─────────────┐   ┌─────────────┐
│  Backend 1  │   │  Backend 2  │   │  Backend 3  │
│  (EC2/ECS)  │   │  (EC2/ECS)  │   │  (EC2/ECS)  │
│  Socket.io  │   │  Socket.io  │   │  Socket.io  │
└──────┬──────┘   └──────┬──────┘   └──────┬──────┘
       │                 │                 │
       └─────────────────┴─────────────────┘
                        │
                        ▼
              ┌─────────────────┐
              │  Redis Cluster  │
              │  (Pub/Sub for   │
              │   Socket.io)    │
              └─────────────────┘
                        │
                ┌───────┴────────┐
                ▼                ▼
        ┌───────────────┐  ┌──────────────┐
        │  PostgreSQL   │  │  OpenAI API  │
        │  (Incidents)  │  │  (Triage)    │
        └───────────────┘  └──────────────┘
```

---

This architecture diagram provides a comprehensive visual reference for understanding how all components interact in the Chain of Life system! 🚑
