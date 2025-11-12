/**
 * Backend Entry Point
 * Sets up Express server with socket.io for real-time communication
 * Handles CORS, routes registration, and socket event listeners
 */

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const routes = require('./routes');

const app = express();
const server = http.createServer(app);

// Socket.io setup with CORS for frontend
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Make io available to routes
app.set('io', io);

// Register API routes
app.use('/api', routes);

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log(`[Socket.io] Client connected: ${socket.id}`);

  // Volunteer accepts incident
  socket.on('volunteer_accept', (data) => {
    console.log('[Socket.io] Volunteer accepted:', data);
    
    // Broadcast volunteer update to all clients
    io.emit('volunteer_update', {
      volunteerId: data.volunteerId,
      incidentId: data.incidentId,
      status: 'en_route',
      eta: data.eta || 180 // seconds
    });
  });

  // Request ambulance dispatch
  socket.on('request_ambulance', async (data) => {
    console.log('[Socket.io] Ambulance requested:', data);
    
    // This will trigger routing and preemption
    // The route calculation happens in orchestrator.js
    const orchestrator = require('./orchestrator');
    
    try {
      await orchestrator.dispatchAmbulance(data.incidentId, data.from, data.to, io);
    } catch (error) {
      console.error('[Socket.io] Ambulance dispatch error:', error);
      socket.emit('error', { message: 'Failed to dispatch ambulance' });
    }
  });

  socket.on('disconnect', () => {
    console.log(`[Socket.io] Client disconnected: ${socket.id}`);
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`🚑 Chain of Life Backend running on http://localhost:${PORT}`);
  console.log(`📡 Socket.io ready for real-time events`);
  console.log(`🔑 OpenAI API: ${process.env.OPENAI_API_KEY ? 'Configured' : 'Using Mock Triage'}`);
});

module.exports = { app, io, server };
