const path = require('node:path');
const express = require('express');
const { ShowroomStore } = require('./data/store');
const { createBikesRouter } = require('./routes/bikes');
const { createBookingsRouter } = require('./routes/bookings');

function createApp(options = {}) {
  const app = express();
  const store = options.store || new ShowroomStore(options.dataFilePath);

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'Apex Moto Sports Bike Showroom',
      timestamp: new Date().toISOString()
    });
  });

  app.get('/api/summary', (_req, res) => {
    res.json({ summary: store.getSummary() });
  });

  app.use('/api/bikes', createBikesRouter(store));
  app.use('/api/bookings', createBookingsRouter(store));

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  const publicDir = path.join(__dirname, '..', 'public');
  app.use(express.static(publicDir));

  app.use((_req, res) => {
    res.sendFile(path.join(publicDir, 'index.html'));
  });

  app.use((err, _req, res, _next) => {
    console.error('Unhandled server error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  });

  return { app, store };
}

module.exports = { createApp };
