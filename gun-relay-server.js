// Simple Gun relay server for Render.com
// This server acts as a relay/signal server for Gun.js
// Deploy this to Render.com (free tier)

import cors from 'cors';
import express from 'express';
import Gun from 'gun';
import http from 'http';

const app = express();
const port = process.env.PORT || 8765;

// Enable CORS for all origins (adjust for production)
app.use(cors());

// Health check endpoint (for cron jobs to keep server alive)
app.get('/', (req, res) => {
  res.json({
    status: 'online',
    service: 'Gun Relay Server',
    timestamp: Date.now(),
    uptime: process.uptime(),
  });
});

// Ping endpoint for cron
app.get('/ping', (req, res) => {
  res.json({ pong: Date.now() });
});

// Create HTTP server
const server = http.createServer(app);

// Initialize Gun with the server
const gun = Gun({
  web: server,
  axe: false, // Disable logging in production
});

// Start server
server.listen(port, () => {
  console.log(`Gun relay server running on port ${port}`);
  console.log(`Health check: http://localhost:${port}/`);
  console.log(`Gun endpoint: ws://localhost:${port}/gun`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
