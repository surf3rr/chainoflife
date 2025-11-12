/**
 * Main App Component
 * Sets up React Router and socket.io connection context
 * Provides real-time event handling to all child components
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState, createContext, lazy, Suspense } from 'react';
import { io } from 'socket.io-client';

// Lazy load components to catch import errors
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Volunteer = lazy(() => import('./pages/Volunteer'));

// Create socket context for sharing across components
export const SocketContext = createContext(null);

const BACKEND_URL = 'http://localhost:3001';

function App() {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initialize socket.io connection
    const socketInstance = io(BACKEND_URL, {
      transports: ['websocket', 'polling']
    });

    socketInstance.on('connect', () => {
      console.log('[Socket.io] Connected to backend');
      setConnected(true);
    });

    socketInstance.on('disconnect', () => {
      console.log('[Socket.io] Disconnected from backend');
      setConnected(false);
    });

    socketInstance.on('connect_error', (error) => {
      console.error('[Socket.io] Connection error:', error);
    });

    setSocket(socketInstance);
    setLoading(false);

    // Cleanup on unmount
    return () => {
      socketInstance.close();
    };
  }, []);

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh', 
        background: '#0a0e27',
        color: '#fff',
        fontSize: '24px'
      }}>
        Loading Chain of Life...
      </div>
    );
  }

  return (
    <SocketContext.Provider value={socket}>
      <Router>
        <div style={{ width: '100vw', height: '100vh' }}>
          {!connected && (
            <div style={{
              position: 'fixed',
              top: 10,
              right: 10,
              background: '#ff6b6b',
              padding: '8px 16px',
              borderRadius: '4px',
              fontSize: '14px',
              zIndex: 10000
            }}>
              ⚠️ Disconnected from server
            </div>
          )}
          
          <Suspense fallback={
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              height: '100vh',
              background: '#0a0e27',
              color: '#fff',
              fontSize: '20px'
            }}>
              Loading components...
            </div>
          }>
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/volunteer" element={<Volunteer />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </Suspense>
        </div>
      </Router>
    </SocketContext.Provider>
  );
}

export default App;
