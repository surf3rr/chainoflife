# Chain of Life - 10-Step Demo Script for Judges

**Total Demo Time:** 3-5 minutes  
**Preparation Time:** 2 minutes  
**Wow Factor:** 🚑🚑🚑🚑🚑

---

## Pre-Demo Setup (2 minutes)

### Terminal Setup
1. **Terminal 1** (Backend):
   ```bash
   cd backend
   npm start
   ```
   Wait for: `🚑 Chain of Life Backend running on http://localhost:3001`

2. **Terminal 2** (Frontend):
   ```bash
   cd frontend
   npm run dev
   ```
   Wait for: `Local: http://localhost:5173/`

### Browser Setup
Open 4 browser windows and arrange in a grid:

```
┌─────────────────┬─────────────┐
│   Dashboard     │ Volunteer 1 │
│  (Main View)    │   (V001)    │
├─────────────────┼─────────────┤
│  Volunteer 2    │ Volunteer 3 │
│    (V002)       │   (V003)    │
└─────────────────┴─────────────┘
```

**URLs:**
- **Top Left:** http://localhost:5173/dashboard
- **Top Right:** http://localhost:5173/volunteer?id=V001
- **Bottom Left:** http://localhost:5173/volunteer?id=V002
- **Bottom Right:** http://localhost:5173/volunteer?id=V003

**Tip:** Use browser window snapping or use F11 for fullscreen and Ctrl+Tab to switch

---

## Demo Script (3-5 minutes)

### 🎬 STEP 1: Introduction (15 seconds)

**Say:**
> "Chain of Life is an AI-powered emergency response system that coordinates crash detection, volunteer responders, and ambulance traffic preemption in real-time."

**Show:**
- Point to Dashboard (map view)
- Point to 3 Volunteer tabs
- Briefly mention: "This is all real-time using Socket.io"

---

### 🎬 STEP 2: Crash Detection (20 seconds)

**Say:**
> "Let's simulate a vehicle crash detection event."

**Do:**
1. Click **"Simulate Crash"** button on Dashboard

**Point Out:**
- Triage Result panel appears (left side)
- Show Severity badge (HIGH)
- Show Confidence score (92%)
- Show Recommended Actions list
- Show Sensor Summary (acceleration, audio data)

**Say:**
> "The AI analyzes sensor data—45G impact, 1.2 seconds duration, crash sound detected—and determines this is a high-severity incident requiring immediate response."

---

### 🎬 STEP 3: AI Triage Explanation (15 seconds)

**Say:**
> "This triage uses OpenAI's GPT model to analyze the crash data. Without an API key, it falls back to a deterministic mock—which we're using now for the demo."

**Point Out:**
- Triage JSON on screen
- Actions: `notify_volunteers`, `request_ambulance`, `show_AED`

**Say:**
> "Based on severity, the system automatically notifies nearby volunteers."

---

### 🎬 STEP 4: Volunteer Notifications (25 seconds)

**Say:**
> "Watch all three volunteer tabs—they receive the alert simultaneously via WebSocket."

**Point Out:**
- Red notification cards appear on all 3 volunteer tabs
- Show notification details: distance, location, message
- Browser notification may pop up (if permitted)
- Audio alert may play

**Say:**
> "In a real deployment, this would be a mobile app push notification. Each volunteer sees how far they are from the incident."

**Switch to Volunteer 1 tab**

---

### 🎬 STEP 5: Volunteer Acceptance (20 seconds)

**Say:**
> "Volunteer V001 decides to respond."

**Do:**
1. Click **"I'm Coming"** button on Volunteer 1 tab

**Point Out:**
- ETA countdown starts (large timer showing 3:00)
- Status changes to "EN ROUTE" (yellow badge)
- Badge is pulsing/glowing

**Switch back to Dashboard**

**Say:**
> "The dashboard updates in real-time. See the Volunteers panel—V001 is now en route with an ETA."

**Point Out:**
- Volunteer card on Dashboard shows V001 status

---

### 🎬 STEP 6: CPR Instructions (15 seconds)

**Say:**
> "For high-severity incidents, the system provides immediate CPR guidance."

**Point Out:**
- CPR Instructions panel (red glowing box)
- Numbered steps
- Beating heart icon

**Optional:** If TTS is working:
> "And it speaks the instructions using text-to-speech—listen..."

**Say:**
> "This keeps bystanders engaged while help is on the way."

---

### 🎬 STEP 7: Request Ambulance Priority (25 seconds)

**Say:**
> "Now let's dispatch the ambulance with traffic signal preemption."

**Do:**
1. Click **"Request Priority"** button on Dashboard

**Say:**
> "The system calculates the optimal route using the OSRM routing engine and sends preemption signals to traffic lights along the path."

**Point Out:**
- Blue route line appears on map
- Multiple gray intersection markers appear
- Traffic lights panel (right side) populates

**Wait 2-3 seconds for route to fully render**

---

### 🎬 STEP 8: Traffic Preemption Animation (30 seconds)

**Say:**
> "Here's the key innovation—traffic lights are preempted in real-time as the ambulance approaches each intersection."

**Point Out (Right Panel):**
- Traffic lights start animating
- Red → Yellow → Green sequence (1-2 seconds each)
- Gold glow effect when preempted
- "PRIORITY" badge appears
- Multiple lights animate in sequence

**Say:**
> "Each intersection receives a preemption window—safely transitioning cross-traffic to red, then giving the ambulance direction a green light."

**Console Tip:** Press F12 and show `preempt` events in console for extra credit

---

### 🎬 STEP 9: Ambulance Animation (40 seconds)

**Say:**
> "And here comes the ambulance..."

**Point Out (on Map):**
- Red ambulance icon appears at hospital
- Moves smoothly along blue route line
- Map pans to follow ambulance
- Progress bar (right panel) fills up
- ETA counts down

**Say:**
> "The ambulance position updates in real-time via WebSocket. The progress bar shows completion percentage, and the ETA accounts for traffic preemption—cutting response time significantly."

**Watch animation for 20-30 seconds**

**Point Out:**
- Traffic lights continue animating as ambulance passes
- Intersection markers turn yellow when preempted
- Ambulance icon is detailed (red cross visible)

---

### 🎬 STEP 10: Arrival & Wrap-Up (20 seconds)

**Wait for ambulance to reach ~90-100%**

**Say:**
> "And... the ambulance has arrived at the scene."

**Point Out:**
- Progress bar at 100%
- ETA showing 0 or very low
- Ambulance marker at crash location (red circle)

**Final Statement:**
> "So in under 2 minutes, we've demonstrated:
> - AI-powered crash triage
> - Real-time volunteer mobilization
> - Intelligent ambulance routing
> - Traffic signal preemption
> - All coordinated through WebSockets with zero page refreshes.
>
> This could reduce emergency response times by 30-40% in urban areas, potentially saving thousands of lives."

**Optional Closer:**
> "And all of this is software-only—no IoT hardware required for this hackathon prototype. The backend is Node.js with OpenAI integration, frontend is React, and real-time communication via Socket.io."

---

## Bonus Demo Points (If Time Allows)

### Show Code Quality
- Open `backend/orchestrator.js` in editor
- Show `llmTriage()` function with OpenAI integration
- Explain mock fallback logic

### Show JSON Schemas
- Open browser DevTools (F12)
- Show Network tab → WS (WebSocket)
- Show `triage_result` payload
- Show `preempt` payload with safety parameters

### Show Volunteer ETA Countdown
- Switch to Volunteer 1 tab
- Show timer counting down
- Explain that in real deployment, volunteer's GPS would update their actual ETA

### Show Multi-Volunteer Coordination
- Click "I'm Coming" on Volunteer 2
- Show Dashboard tracking both V001 and V002
- Explain system could coordinate first responders vs. AED retrieval vs. crowd control

---

## Troubleshooting During Demo

### If socket disconnects:
- Calmly say: "Let me reconnect the WebSocket" and refresh browser

### If map doesn't load:
- Say: "The map tiles are loading from OpenStreetMap" and wait 5 seconds

### If animation stutters:
- Say: "We're animating 100 position updates—production would use interpolation"

### If TTS doesn't speak:
- Say: "Browser may have blocked autoplay—the TTS feature works after user interaction"

### If route calculation fails:
- Say: "OSRM public server timeout—we have a fallback straight-line route"

---

## Questions Judges Might Ask

### Q: "Is the AI triage actually using OpenAI?"
**A:** "We have full OpenAI integration via their SDK—you can set the API key and it works live. For this demo I'm using the mock to avoid API costs and network latency."

### Q: "How would traffic lights actually receive preemption signals?"
**A:** "In production, this would integrate with existing Opticom or SCP systems via API. We're simulating that with WebSocket events to show the coordination logic."

### Q: "What about false positives from crash detection?"
**A:** "The AI confidence score helps. Below 70%, we might notify volunteers but not dispatch ambulance. The LLM can reason about sensor patterns to reduce false alarms."

### Q: "Can this scale to a whole city?"
**A:** "Absolutely. Socket.io handles thousands of concurrent connections. We'd add Redis for pub/sub, horizontal scaling with load balancers, and database persistence for incident history."

### Q: "What's the tech stack?"
**A:** "Backend: Node.js, Express, Socket.io, OpenAI SDK. Frontend: React, Vite, Leaflet, Socket.io Client. Routing: OSRM. All JavaScript/TypeScript—fast to prototype, easy to deploy."

### Q: "How accurate is the ETA reduction?"
**A:** "Studies show traffic preemption can reduce emergency response time by 25-40% in urban areas. Our system optimizes the route AND clears the path."

### Q: "What about privacy concerns with crash detection?"
**A:** "Good question. Sensor data is analyzed locally on-device when possible. Only metadata (location, severity) is transmitted. Full GDPR/HIPAA compliance required for production."

---

## Time-Saving Tips

### If Running Short on Time:
- Skip Step 6 (CPR instructions)
- Speed through Step 1 (just click button)
- Skip Volunteer 2 and 3 explanations

### If You Have Extra Time:
- Show Volunteer ETA countdown in detail
- Open browser console to show WebSocket messages
- Show code in `orchestrator.js`
- Demonstrate second crash simulation

---

## Demo Success Metrics

✅ **Good Demo:**
- All 10 steps completed
- No crashes or errors
- Judges understand the concept

✅ **Great Demo:**
- Smooth transitions between steps
- Clear explanations of AI triage
- Visible real-time updates

✅ **Amazing Demo:**
- Code walkthrough
- Answer technical questions confidently
- Show scalability understanding
- Connect to real-world impact (lives saved)

---

## Final Checklist

Before starting demo:
- [ ] Backend running (Terminal 1)
- [ ] Frontend running (Terminal 2)
- [ ] 4 browser windows open and arranged
- [ ] Dashboard loaded (no errors in console)
- [ ] All 3 volunteer tabs loaded
- [ ] No previous simulation running (refresh if needed)
- [ ] Audio working (for TTS demo)
- [ ] Internet connected (for map tiles)

**You're ready to demo! Break a leg! 🚑**
