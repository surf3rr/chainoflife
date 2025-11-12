/**
 * Volunteer Page
 * Mobile-friendly view for volunteer responders
 * Receives notifications and allows acceptance of incidents
 */

import { useContext, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SocketContext } from '../App';
import './Volunteer.css';

function Volunteer() {
  const socket = useContext(SocketContext);
  const [searchParams] = useSearchParams();
  const volunteerId = searchParams.get('id') || 'V000';
  
  const [notifications, setNotifications] = useState([]);
  const [activeIncident, setActiveIncident] = useState(null);
  const [status, setStatus] = useState('available');
  const [eta, setEta] = useState(180); // seconds

  useEffect(() => {
    if (!socket) return;

    // Listen for volunteer notifications
    socket.on('notify_volunteer', (data) => {
      console.log('[Volunteer] Notification received:', data);
      
      // Only show if this is for us (or broadcast to all)
      if (!data.volunteerId || data.volunteerId === volunteerId) {
        setNotifications(prev => [data, ...prev]);
        
        // Play notification sound
        playNotificationSound();
        
        // Browser notification if permitted
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('Emergency Alert', {
            body: data.message,
            icon: '🚑',
            tag: data.incidentId
          });
        }
      }
    });

    // Listen for status updates
    socket.on('volunteer_update', (data) => {
      if (data.volunteerId === volunteerId) {
        console.log('[Volunteer] Status updated:', data);
        setStatus(data.status);
      }
    });

    return () => {
      socket.off('notify_volunteer');
      socket.off('volunteer_update');
    };
  }, [socket, volunteerId]);

  // Request notification permission on mount
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Accept incident
  const handleAccept = (notification) => {
    if (!socket) {
      alert('Not connected to server');
      return;
    }

    console.log('[Volunteer] Accepting incident:', notification.incidentId);
    
    setActiveIncident(notification);
    setStatus('en_route');
    
    // Emit acceptance to backend
    socket.emit('volunteer_accept', {
      volunteerId,
      incidentId: notification.incidentId,
      eta
    });

    // Start ETA countdown
    const interval = setInterval(() => {
      setEta(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          setStatus('arrived');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Play notification sound (simple beep using Web Audio API)
  const playNotificationSound = () => {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = 800;
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch (error) {
      console.log('[Volunteer] Audio not supported:', error);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="volunteer-page">
      <header className="volunteer-header">
        <h1>🚑 Volunteer Responder</h1>
        <div className="volunteer-id">ID: {volunteerId}</div>
        <div className={`volunteer-status status-${status}`}>
          {status.toUpperCase()}
        </div>
      </header>

      <main className="volunteer-content">
        {/* Active Incident */}
        {activeIncident && (
          <section className="active-incident">
            <h2>🚨 Active Response</h2>
            <div className="incident-details">
              <div className="detail-row">
                <strong>Incident:</strong> {activeIncident.incidentId}
              </div>
              <div className="detail-row">
                <strong>Location:</strong> {activeIncident.location.lat.toFixed(4)}, {activeIncident.location.lng.toFixed(4)}
              </div>
              <div className="detail-row">
                <strong>Distance:</strong> {activeIncident.distance}m
              </div>
              {status === 'en_route' && (
                <div className="eta-display">
                  <div className="eta-label">ETA</div>
                  <div className="eta-time">{formatTime(eta)}</div>
                </div>
              )}
              {status === 'arrived' && (
                <div className="arrived-badge">
                  ✅ ARRIVED AT SCENE
                </div>
              )}
            </div>
          </section>
        )}

        {/* Notifications */}
        <section className="notifications-section">
          <h2>📢 Notifications</h2>
          {notifications.length > 0 ? (
            <div className="notifications-list">
              {notifications.map((notif, index) => (
                <div key={index} className="notification-card">
                  <div className="notification-header">
                    <span className="notification-time">
                      {new Date(notif.timestamp).toLocaleTimeString()}
                    </span>
                    <span className="notification-distance">
                      {notif.distance}m away
                    </span>
                  </div>
                  <div className="notification-message">
                    {notif.message}
                  </div>
                  <div className="notification-location">
                    📍 {notif.location.lat.toFixed(4)}, {notif.location.lng.toFixed(4)}
                  </div>
                  {!activeIncident && status === 'available' && (
                    <button 
                      className="btn btn-accept"
                      onClick={() => handleAccept(notif)}
                    >
                      ✓ I'm Coming
                    </button>
                  )}
                  {activeIncident?.incidentId === notif.incidentId && (
                    <div className="responding-badge">Responding...</div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">🔔</div>
              <p>No notifications yet</p>
              <p className="empty-subtitle">You'll be alerted when an emergency occurs nearby</p>
            </div>
          )}
        </section>

        {/* Skills */}
        <section className="skills-section">
          <h3>🎯 Your Skills</h3>
          <div className="skills-badges">
            <span className="skill-badge">CPR Certified</span>
            <span className="skill-badge">First Aid</span>
            <span className="skill-badge">AED Trained</span>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Volunteer;
