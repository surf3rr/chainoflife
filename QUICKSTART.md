# Quick Start Guide - Chain of Life

## Prerequisites Check

Before starting, ensure you have:
- [ ] Node.js 18+ installed (`node --version`)
- [ ] npm installed (`npm --version`)
- [ ] Two terminal windows available

## 5-Minute Setup

### Step 1: Install Backend Dependencies (Terminal 1)
```powershell
cd backend
npm install
```
**Wait time:** ~30-60 seconds

### Step 2: Install Frontend Dependencies (Terminal 2)
```powershell
cd frontend
npm install
```
**Wait time:** ~30-60 seconds

### Step 3: Start Backend (Terminal 1)
```powershell
npm start
```
**Expected output:**
```
🚑 Chain of Life Backend running on http://localhost:3001
📡 Socket.io ready for real-time events
🔑 OpenAI API: Using Mock Triage
```

### Step 4: Start Frontend (Terminal 2)
```powershell
npm run dev
```
**Expected output:**
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
```

### Step 5: Open Browser Tabs

1. **Dashboard** (main view): http://localhost:5173/dashboard
2. **Volunteer 1**: http://localhost:5173/volunteer?id=V001
3. **Volunteer 2**: http://localhost:5173/volunteer?id=V002
4. **Volunteer 3**: http://localhost:5173/volunteer?id=V003

**Tip:** Arrange windows side-by-side for best demo experience!

## Quick Demo (2 Minutes)

### Action 1: Simulate Crash
- Click "Simulate Crash" button on Dashboard
- ✅ Triage JSON appears
- ✅ All 3 volunteer tabs receive notification

### Action 2: Volunteer Responds
- Switch to Volunteer 1 tab
- Click "I'm Coming" button
- ✅ Dashboard shows V001 status
- ✅ ETA countdown starts

### Action 3: Request Priority
- On Dashboard, click "Request Priority"
- ✅ Route appears on map
- ✅ Traffic lights animate (red → yellow → green)
- ✅ Ambulance icon moves along route
- ✅ Progress bar updates

**Total Demo Time:** ~90 seconds

## Troubleshooting

### Backend won't start
```powershell
# Check if port 3001 is in use
netstat -ano | findstr :3001

# Kill process if needed
taskkill /PID <PID> /F
```

### Frontend won't start
```powershell
# Check if port 5173 is in use
netstat -ano | findstr :5173

# Kill process if needed
taskkill /PID <PID> /F
```

### Socket not connecting
1. Ensure backend is running (Terminal 1 shows no errors)
2. Check browser console for errors (F12)
3. Refresh browser page

### npm install errors
```powershell
# Clear cache and retry
npm cache clean --force
npm install
```

### Map not loading
- Check internet connection (Leaflet tiles from OSM)
- Wait 5-10 seconds for tiles to load
- Check browser console for errors

## Optional: OpenAI Integration

To enable real AI triage instead of mock:

### PowerShell
```powershell
$env:OPENAI_API_KEY="sk-your-key-here"
cd backend
npm start
```

### CMD
```cmd
set OPENAI_API_KEY=sk-your-key-here
cd backend
npm start
```

You'll see: `🔑 OpenAI API: Configured`

## Keyboard Shortcuts

While running:
- `Ctrl + C` - Stop server (in terminal)
- `F5` - Refresh browser
- `F12` - Open browser console (see socket events)
- `Ctrl + Shift + I` - Open DevTools

## Next Steps

1. ✅ Run through Quick Demo above
2. 📖 Read full [README.md](README.md) for 10-step demo
3. 🗂️ Review [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) for architecture
4. 🎨 Customize mock data in `backend/routes.js`
5. 🗺️ Adjust map center in `frontend/src/pages/Dashboard.jsx`

## Video Demo Tips

For recording a demo video:

1. **Setup Shot** (5s)
   - Show 4 browser windows arranged
   - Point to Dashboard, Volunteer 1, 2, 3

2. **Crash Detection** (15s)
   - Click "Simulate Crash"
   - Show triage JSON
   - Show all volunteers get notified

3. **Volunteer Response** (15s)
   - Click "I'm Coming" on V001
   - Show status update on Dashboard
   - Show ETA countdown

4. **Priority Routing** (30s)
   - Click "Request Priority"
   - Narrate: "Route calculated, traffic lights preempted"
   - Show ambulance animation
   - Point out progress bar

5. **Wrap Up** (5s)
   - Show ambulance arrival (100%)
   - "Emergency response complete!"

**Total Video Length:** ~70 seconds

## Performance Expectations

- Backend startup: < 2 seconds
- Frontend startup: < 5 seconds
- Socket connection: < 1 second
- Triage response: < 2 seconds
- Route calculation: < 3 seconds
- Ambulance animation: ~60-120 seconds (depends on route)
- Traffic light sequence: 5 seconds per intersection

## Browser Console Commands

Useful for debugging:

```javascript
// Check socket connection
window.socket

// Manually trigger events
socket.emit('request_ambulance', {
  incidentId: 'TEST',
  from: { lat: 40.7580, lng: -73.9855 },
  to: { lat: 40.7128, lng: -74.0060 }
})

// View all listeners
socket.listeners('triage_result')
```

## Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| "Cannot find module" | Run `npm install` in correct directory |
| Port already in use | Change port in config or kill process |
| Map shows gray tiles | Check internet connection |
| No socket events | Ensure backend is running first |
| TTS not working | Browser may block autoplay - click page first |
| Notification permission denied | Allow notifications in browser settings |

## Support

For issues:
1. Check browser console (F12)
2. Check backend terminal for errors
3. Verify both servers are running
4. Try restarting both servers

---

**Ready to demo?** Follow the 5-Minute Setup above! 🚀
