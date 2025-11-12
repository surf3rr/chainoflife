/**
 * Dashboard Page
 * Main command center for emergency response system
 * Features: map view, crash simulation, triage display, traffic lights, ambulance tracking
 */

import { useContext, useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, CircleMarker } from 'react-leaflet';
import { SocketContext } from '../App';
import TrafficLight from '../components/TrafficLight';
import AmbulanceAnimator from '../components/AmbulanceAnimator';
import L from 'leaflet';
import './Dashboard.css';

// Fix for default marker icons in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const HOSPITAL_LOCATION = { lat: 40.7580, lng: -73.9855 }; // NYC example
const INCIDENT_LOCATION = { lat: 40.7128, lng: -74.0060 };

function Dashboard() {
  const socket = useContext(SocketContext);
  
  // State management
  const [triageResult, setTriageResult] = useState(null);
  const [volunteers, setVolunteers] = useState([]);
  const [intersections, setIntersections] = useState([]);
  const [preemptedIntersections, setPreemptedIntersections] = useState(new Set());
  const [ambulancePos, setAmbulancePos] = useState(null);
  const [routePolyline, setRoutePolyline] = useState([]);
  const [incidentMarker, setIncidentMarker] = useState(null);
  const [showCPRInstructions, setShowCPRInstructions] = useState(false);

  // Socket.io event listeners
  useEffect(() => {
    if (!socket) return;

    // Triage result received
    socket.on('triage_result', (data) => {
      console.log('[Dashboard] Triage result:', data);
      setTriageResult(data);
      
      // Start CPR instructions if high severity
      if (data.severity === 'high') {
        setShowCPRInstructions(true);
        speakCPRInstructions();
      }
    });

    // Volunteer notification
    socket.on('notify_volunteer', (data) => {
      console.log('[Dashboard] Volunteer notified:', data);
    });

    // Volunteer status update
    socket.on('volunteer_update', (data) => {
      console.log('[Dashboard] Volunteer update:', data);
      setVolunteers(prev => {
        const existing = prev.find(v => v.volunteerId === data.volunteerId);
        if (existing) {
          return prev.map(v => 
            v.volunteerId === data.volunteerId ? { ...v, ...data } : v
          );
        }
        return [...prev, data];
      });
    });

    // Traffic preemption signal
    socket.on('preempt', (data) => {
      console.log('[Dashboard] Preempt signal:', data);
      setPreemptedIntersections(prev => new Set([...prev, data.intersectionId]));
      
      // Clear preempt after duration
      setTimeout(() => {
        setPreemptedIntersections(prev => {
          const next = new Set(prev);
          next.delete(data.intersectionId);
          return next;
        });
      }, 5000);
    });

    // Ambulance position update
    socket.on('ambulance_position', (data) => {
      console.log('[Dashboard] Ambulance position:', data);
      setAmbulancePos(data);
    });

    return () => {
      socket.off('triage_result');
      socket.off('notify_volunteer');
      socket.off('volunteer_update');
      socket.off('preempt');
      socket.off('ambulance_position');
    };
  }, [socket]);

  // Simulate crash event
  const handleSimulateCrash = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/simulate-crash', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sensorData: {
            accelDelta: 45.2,
            durationMs: 1200,
            audioTranscript: 'Loud crash and glass breaking detected'
          },
          location: INCIDENT_LOCATION
        })
      });
      
      const data = await response.json();
      console.log('[Dashboard] Crash simulated:', data);
      setIncidentMarker(INCIDENT_LOCATION);
      
    } catch (error) {
      console.error('[Dashboard] Crash simulation error:', error);
      alert('Failed to simulate crash. Is backend running?');
    }
  };

  // Request ambulance with priority routing
  const handleRequestPriority = () => {
    if (!socket) {
      alert('Socket not connected');
      return;
    }

    console.log('[Dashboard] Requesting ambulance with priority...');
    
    socket.emit('request_ambulance', {
      incidentId: triageResult?.incidentId || 'TEST',
      from: HOSPITAL_LOCATION,
      to: incidentMarker || INCIDENT_LOCATION
    });

    // Mock route for immediate visual feedback
    fetch(`http://localhost:3001/api/route?from=${HOSPITAL_LOCATION.lat},${HOSPITAL_LOCATION.lng}&to=${INCIDENT_LOCATION.lat},${INCIDENT_LOCATION.lng}`)
      .then(res => res.json())
      .then(data => {
        if (data.success && data.route) {
          setRoutePolyline(data.route.polyline);
          setIntersections(data.route.intersections);
        }
      })
      .catch(err => console.error('[Dashboard] Route fetch error:', err));
  };

  // Text-to-Speech for CPR instructions
  const speakCPRInstructions = () => {
    if (!('speechSynthesis' in window)) {
      console.log('[Dashboard] TTS not supported');
      return;
    }

    const instructions = [
      'Emergency CPR guidance initiated.',
      'Place the heel of one hand on the center of the chest.',
      'Place your other hand on top and interlock your fingers.',
      'Push hard and fast at a rate of 100 to 120 compressions per minute.',
      'Continue compressions until help arrives.'
    ];

    instructions.forEach((text, index) => {
      setTimeout(() => {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.9;
        utterance.pitch = 1.0;
        window.speechSynthesis.speak(utterance);
      }, index * 4000);
    });
  };

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <h1>🚑 Chain of Life - Emergency Command Center</h1>
        <div className="header-actions">
          <button className="btn btn-danger" onClick={handleSimulateCrash}>
            ⚠️ Simulate Crash
          </button>
          <button 
            className="btn btn-warning" 
            onClick={handleRequestPriority}
            disabled={!triageResult}
          >
            🚨 Request Priority
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="dashboard-content">
        {/* Left Panel */}
        <aside className="side-panel">
          {/* Triage Result */}
          <div className="panel-section">
            <h2>📋 Triage Result</h2>
            {triageResult ? (
              <div className="triage-display">
                <div className={`severity-badge severity-${triageResult.severity}`}>
                  {triageResult.severity.toUpperCase()}
                </div>
                <div className="triage-field">
                  <strong>Incident ID:</strong> {triageResult.incidentId}
                </div>
                <div className="triage-field">
                  <strong>Confidence:</strong> {(triageResult.confidence * 100).toFixed(1)}%
                </div>
                <div className="triage-field">
                  <strong>Actions:</strong>
                  <ul>
                    {triageResult.actions.map((action, i) => (
                      <li key={i}>{action}</li>
                    ))}
                  </ul>
                </div>
                <div className="triage-field">
                  <strong>Sensor Summary:</strong>
                  <pre>{JSON.stringify(triageResult.sensorSummary, null, 2)}</pre>
                </div>
              </div>
            ) : (
              <p className="placeholder">No active incident</p>
            )}
          </div>

          {/* Volunteers */}
          <div className="panel-section">
            <h2>👥 Volunteers</h2>
            {volunteers.length > 0 ? (
              <div className="volunteer-list">
                {volunteers.map(v => (
                  <div key={v.volunteerId} className="volunteer-card">
                    <strong>{v.volunteerId}</strong>
                    <span className={`status-badge status-${v.status}`}>
                      {v.status}
                    </span>
                    {v.eta && <div>ETA: {v.eta}s</div>}
                  </div>
                ))}
              </div>
            ) : (
              <p className="placeholder">No volunteers responding</p>
            )}
          </div>

          {/* CPR Instructions */}
          {showCPRInstructions && (
            <div className="panel-section cpr-instructions">
              <h2>💓 CPR Instructions</h2>
              <ol>
                <li>Place heel of hand on center of chest</li>
                <li>Interlock fingers</li>
                <li>Push hard and fast (100-120/min)</li>
                <li>Continue until help arrives</li>
              </ol>
              <div className="cpr-metronome">♪ Beat: 🫀</div>
            </div>
          )}
        </aside>

        {/* Map View */}
        <main className="map-container">
          <MapContainer
            center={[40.7380, -73.9850]}
            zoom={13}
            style={{ width: '100%', height: '100%' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            {/* Hospital marker */}
            <Marker position={[HOSPITAL_LOCATION.lat, HOSPITAL_LOCATION.lng]}>
              <Popup>🏥 Hospital</Popup>
            </Marker>

            {/* Incident marker */}
            {incidentMarker && (
              <CircleMarker
                center={[incidentMarker.lat, incidentMarker.lng]}
                radius={15}
                fillColor="red"
                fillOpacity={0.7}
                color="white"
                weight={3}
              >
                <Popup>
                  <strong>⚠️ Crash Location</strong>
                  <br />
                  {triageResult && `Severity: ${triageResult.severity}`}
                </Popup>
              </CircleMarker>
            )}

            {/* Route polyline */}
            {routePolyline.length > 0 && (
              <Polyline
                positions={routePolyline.map(p => [p.lat, p.lng])}
                color="blue"
                weight={4}
                opacity={0.7}
              />
            )}

            {/* Ambulance */}
            {ambulancePos && (
              <AmbulanceAnimator
                position={ambulancePos}
                routeId={ambulancePos.routeId}
                progressPct={ambulancePos.progressPct}
                eta={ambulancePos.eta}
              />
            )}

            {/* Intersection markers */}
            {intersections.map(intersection => (
              <CircleMarker
                key={intersection.id}
                center={[intersection.lat, intersection.lng]}
                radius={8}
                fillColor={preemptedIntersections.has(intersection.id) ? 'yellow' : 'gray'}
                fillOpacity={0.8}
                color="white"
                weight={2}
              >
                <Popup>{intersection.name || intersection.id}</Popup>
              </CircleMarker>
            ))}
          </MapContainer>
        </main>

        {/* Right Panel - Traffic Lights */}
        <aside className="side-panel">
          <h2>🚦 Traffic Signals</h2>
          <div className="traffic-lights-grid">
            {intersections.length > 0 ? (
              intersections.map(intersection => (
                <TrafficLight
                  key={intersection.id}
                  intersectionId={intersection.id}
                  preemptActive={preemptedIntersections.has(intersection.id)}
                />
              ))
            ) : (
              <p className="placeholder">No active intersections</p>
            )}
          </div>

          {/* Ambulance Status */}
          {ambulancePos && (
            <div className="panel-section ambulance-status">
              <h2>🚑 Ambulance Status</h2>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${ambulancePos.progressPct * 100}%` }}
                />
              </div>
              <div className="ambulance-stats">
                <div>Progress: {(ambulancePos.progressPct * 100).toFixed(1)}%</div>
                <div>ETA: {ambulancePos.eta}s</div>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

export default Dashboard;
