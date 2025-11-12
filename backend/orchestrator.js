/**
 * AI Orchestrator & Routing Logic
 * Handles LLM-based triage, volunteer notification, and ambulance routing
 * Uses OpenAI API when available, falls back to mock triage
 */

const axios = require('axios');

/**
 * Mock triage function (used when OpenAI API key not available)
 * Returns deterministic triage result based on sensor data
 */
function mockTriage(sensorData, location) {
  const { accelDelta, durationMs, audioTranscript } = sensorData;
  
  // Simple severity logic
  let severity = 'low';
  let confidence = 0.65;
  let actions = ['notify_volunteers'];
  
  if (accelDelta > 40) {
    severity = 'high';
    confidence = 0.92;
    actions = ['notify_volunteers', 'request_ambulance', 'show_AED'];
  } else if (accelDelta > 20) {
    severity = 'medium';
    confidence = 0.78;
    actions = ['notify_volunteers', 'show_AED'];
  }
  
  return {
    severity,
    confidence,
    actions,
    sensorSummary: {
      accelDelta,
      durationMs,
      audioTranscript: audioTranscript || 'crash detected'
    }
  };
}

/**
 * LLM-based triage using OpenAI API
 * Analyzes sensor data and determines emergency response actions
 */
async function llmTriage(sensorData, location) {
  const apiKey = process.env.OPENAI_API_KEY;
  
  if (!apiKey) {
    console.log('[Orchestrator] No OpenAI API key - using mock triage');
    return mockTriage(sensorData, location);
  }
  
  try {
    const OpenAI = require('openai');
    const openai = new OpenAI({ apiKey });
    
    const prompt = `You are an emergency triage AI analyzing crash sensor data.

Sensor Data:
- Acceleration Delta: ${sensorData.accelDelta}G
- Impact Duration: ${sensorData.durationMs}ms
- Audio: "${sensorData.audioTranscript}"
- Location: ${location.lat}, ${location.lng}

Analyze the severity and recommend actions. Respond ONLY with valid JSON:
{
  "severity": "low|medium|high",
  "confidence": 0.0-1.0,
  "actions": ["notify_volunteers", "show_AED", "request_ambulance"],
  "reasoning": "brief explanation"
}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: 'You are an emergency medical triage AI. Always respond with valid JSON only.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.3,
      max_tokens: 200
    });
    
    const content = response.choices[0].message.content;
    const result = JSON.parse(content);
    
    return {
      severity: result.severity,
      confidence: result.confidence,
      actions: result.actions,
      sensorSummary: {
        accelDelta: sensorData.accelDelta,
        durationMs: sensorData.durationMs,
        audioTranscript: sensorData.audioTranscript
      },
      reasoning: result.reasoning
    };
    
  } catch (error) {
    console.error('[Orchestrator] OpenAI API error:', error.message);
    console.log('[Orchestrator] Falling back to mock triage');
    return mockTriage(sensorData, location);
  }
}

/**
 * Get route from OSRM routing service
 * Returns polyline coordinates and intersections along the route
 */
async function getRoute(from, to) {
  try {
    const url = `http://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson&steps=true`;
    
    const response = await axios.get(url, { timeout: 5000 });
    
    if (response.data.code !== 'Ok') {
      throw new Error('OSRM routing failed');
    }
    
    const route = response.data.routes[0];
    const coordinates = route.geometry.coordinates;
    
    // Extract intersections from steps (simplified - every 5th point)
    const intersections = [];
    for (let i = 0; i < coordinates.length; i += Math.floor(coordinates.length / 8)) {
      const [lng, lat] = coordinates[i];
      intersections.push({
        id: `INT_${i}`,
        lat,
        lng,
        name: `Intersection ${intersections.length + 1}`
      });
    }
    
    return {
      polyline: coordinates.map(([lng, lat]) => ({ lat, lng })),
      distance: route.distance, // meters
      duration: route.duration, // seconds
      intersections
    };
    
  } catch (error) {
    console.error('[Orchestrator] Routing error:', error.message);
    
    // Fallback: simple straight line with mock intersections
    const polyline = [
      from,
      { lat: (from.lat + to.lat) / 2, lng: (from.lng + to.lng) / 2 },
      to
    ];
    
    const intersections = [
      { id: 'INT_0', lat: from.lat, lng: from.lng, name: 'Start Intersection' },
      { id: 'INT_1', lat: (from.lat + to.lat) / 2, lng: (from.lng + to.lng) / 2, name: 'Mid Intersection' },
      { id: 'INT_2', lat: to.lat, lng: to.lng, name: 'End Intersection' }
    ];
    
    return {
      polyline,
      distance: 5000,
      duration: 420,
      intersections
    };
  }
}

/**
 * Dispatch ambulance and trigger traffic preemption
 * Calculates route, emits preempt signals, and animates ambulance
 */
async function dispatchAmbulance(incidentId, from, to, io) {
  console.log('[Orchestrator] Dispatching ambulance...');
  
  const routeData = await getRoute(from, to);
  const routeId = `ROUTE_${incidentId}_${Date.now()}`;
  
  // Emit preempt messages for each intersection
  const now = new Date();
  routeData.intersections.forEach((intersection, index) => {
    const windowStart = new Date(now.getTime() + index * 30000); // 30s intervals
    const windowEnd = new Date(windowStart.getTime() + 45000); // 45s window
    
    const preemptMsg = {
      intersectionId: intersection.id,
      routeId,
      windowStart: windowStart.toISOString(),
      windowEnd: windowEnd.toISOString(),
      maxOverrideSeconds: 45,
      safety: {
        failSafeToRed: true,
        minRedDuration: 3
      },
      signature: `PREEMPT_${intersection.id}_${Date.now()}`
    };
    
    console.log(`[Orchestrator] Preempt signal: ${intersection.id}`);
    io.emit('preempt', preemptMsg);
  });
  
  // Animate ambulance along route
  const totalSteps = 100;
  const stepDelay = (routeData.duration * 1000) / totalSteps; // ms per step
  
  for (let step = 0; step <= totalSteps; step++) {
    setTimeout(() => {
      const progressPct = step / totalSteps;
      const index = Math.min(
        Math.floor(progressPct * (routeData.polyline.length - 1)),
        routeData.polyline.length - 1
      );
      
      const position = routeData.polyline[index];
      
      io.emit('ambulance_position', {
        routeId,
        lat: position.lat,
        lng: position.lng,
        progressPct,
        eta: Math.round(routeData.duration * (1 - progressPct))
      });
    }, step * stepDelay);
  }
  
  return {
    routeId,
    polyline: routeData.polyline,
    intersections: routeData.intersections,
    duration: routeData.duration
  };
}

module.exports = {
  llmTriage,
  mockTriage,
  getRoute,
  dispatchAmbulance
};
