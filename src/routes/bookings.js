const express = require('express');

const VALID_STATUSES = new Set(['pending', 'confirmed', 'completed', 'cancelled']);

function createBookingsRouter(store) {
  const router = express.Router();

  router.get('/', (req, res) => {
    res.json({
      bookings: store.listBookings(),
      summary: store.getSummary()
    });
  });

  router.post('/', (req, res) => {
    const { type, bikeId, customerName, email, phone, preferredDate } = req.body || {};

    if (!bikeId || !String(bikeId).trim()) {
      return res.status(400).json({ error: 'Please select a motorcycle.' });
    }
    if (!customerName || String(customerName).trim().length < 2) {
      return res.status(400).json({ error: 'Customer name must be at least 2 characters.' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
      return res.status(400).json({ error: 'A valid email address is required.' });
    }
    if (!phone || String(phone).trim().length < 6) {
      return res.status(400).json({ error: 'A valid contact phone number is required.' });
    }
    if (!preferredDate || !/^\d{4}-\d{2}-\d{2}$/.test(String(preferredDate))) {
      return res.status(400).json({ error: 'Preferred date must be in YYYY-MM-DD format.' });
    }
    if (type && type !== 'test_ride' && type !== 'reservation') {
      return res.status(400).json({ error: 'Booking type must be test_ride or reservation.' });
    }

    const result = store.createBooking(req.body);
    if (result.error) {
      return res.status(result.status || 400).json({ error: result.error });
    }

    res.status(201).json({
      booking: result.booking,
      bike: result.updatedBike,
      summary: store.getSummary()
    });
  });

  router.patch('/:id', (req, res) => {
    const { status } = req.body || {};
    if (!VALID_STATUSES.has(status)) {
      return res.status(400).json({
        error: `Invalid status. Allowed values: ${Array.from(VALID_STATUSES).join(', ')}.`
      });
    }

    const result = store.updateBookingStatus(req.params.id, status);
    if (!result) {
      return res.status(404).json({ error: 'Booking not found.' });
    }
    if (result.error) {
      return res.status(result.status || 400).json({ error: result.error });
    }

    res.json({
      booking: result.booking,
      summary: store.getSummary()
    });
  });

  return router;
}

module.exports = { createBookingsRouter };
