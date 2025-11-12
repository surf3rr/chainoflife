/**
 * Express Routes
 * Defines REST API endpoints for crash simulation and orchestration
 */

const express = require('express');
const router = express.Router();
const orchestrator = require('./orchestrator');

// Nearby volunteers (mock data for demo)
const MOCK_VOLUNTEERS = [
  { id: 'V001', name: 'Alex Chen', lat: 40.7128, lng: -74.0060, skills: ['CPR', 'First Aid'] },
  { id: 'V002', name: 'Maria Garcia', lat: 40.7138, lng: -74.0050, skills: ['CPR', 'AED'] },
  { id: 'V003', name: 'James Wilson', lat: 40.7118, lng: -74.0070, skills: ['First Aid'] }
];

/**
 * POST /api/simulate-crash
 * Simulates crash detection event with sensor data
 * Triggers AI triage and volunteer notification
 */
router.post('/simulate-crash', async (req, res) => {
  try {
    const { sensorData, location } = req.body;
    
    console.log('[API] Crash simulation received:', { sensorData, location });
    
    // Generate unique incident ID
    const incidentId = `INC_${Date.now()}`;
    
    // Call AI triage
    const triageResult = await orchestrator.llmTriage(sensorData, location);
    
    // Build complete triage response
    const fullTriageResult = {
      incidentId,
      ...triageResult
    };
    
    console.log('[API] Triage result:', fullTriageResult);
    
    // Emit triage result to all connected clients
    const io = req.app.get('io');
    io.emit('triage_result', fullTriageResult);
    
    // If actions include notify_volunteers, send notifications
    if (triageResult.actions.includes('notify_volunteers')) {
      MOCK_VOLUNTEERS.forEach(volunteer => {
        const notification = {
          volunteerId: volunteer.id,
          volunteerName: volunteer.name,
          incidentId,
          message: `Emergency detected nearby. Severity: ${triageResult.severity}`,
          location,
          distance: calculateDistance(volunteer, location),
          timestamp: new Date().toISOString()
        };
        
        console.log(`[API] Notifying volunteer ${volunteer.id}`);
        io.emit('notify_volunteer', notification);
      });
    }
    
    // Respond to HTTP request
    res.json({
      success: true,
      incidentId,
      triage: fullTriageResult
    });
    
  } catch (error) {
    console.error('[API] Simulate crash error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/orchestrate
 * Internal endpoint for manual triage orchestration
 */
router.post('/orchestrate', async (req, res) => {
  try {
    const { incidentId, sensorData, location } = req.body;
    
    const triageResult = await orchestrator.llmTriage(sensorData, location);
    
    const fullResult = {
      incidentId: incidentId || `INC_${Date.now()}`,
      ...triageResult
    };
    
    const io = req.app.get('io');
    io.emit('triage_result', fullResult);
    
    res.json({
      success: true,
      result: fullResult
    });
    
  } catch (error) {
    console.error('[API] Orchestrate error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/route
 * Calculate route from point A to point B
 * Query params: from=lat,lng&to=lat,lng
 */
router.get('/route', async (req, res) => {
  try {
    const { from, to } = req.query;
    
    if (!from || !to) {
      return res.status(400).json({
        success: false,
        error: 'Missing from or to parameters'
      });
    }
    
    // Parse coordinates
    const [fromLat, fromLng] = from.split(',').map(Number);
    const [toLat, toLng] = to.split(',').map(Number);
    
    const fromPoint = { lat: fromLat, lng: fromLng };
    const toPoint = { lat: toLat, lng: toLng };
    
    const routeData = await orchestrator.getRoute(fromPoint, toPoint);
    
    res.json({
      success: true,
      route: routeData
    });
    
  } catch (error) {
    console.error('[API] Route error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/volunteers
 * Get list of nearby volunteers (mock data)
 */
router.get('/volunteers', (req, res) => {
  res.json({
    success: true,
    volunteers: MOCK_VOLUNTEERS
  });
});

/**
 * Helper: Calculate distance between two points (simple approximation)
 */
function calculateDistance(point1, point2) {
  const R = 6371e3; // Earth radius in meters
  const φ1 = point1.lat * Math.PI / 180;
  const φ2 = point2.lat * Math.PI / 180;
  const Δφ = (point2.lat - point1.lat) * Math.PI / 180;
  const Δλ = (point2.lng - point1.lng) * Math.PI / 180;
  
  const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ/2) * Math.sin(Δλ/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  
  return Math.round(R * c); // meters
}

module.exports = router;
