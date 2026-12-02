// Health check (Task 24.4). Render calls /api/health to see that the service is up.
const express = require('express');
const mongoose = require('mongoose');

const router = express.Router();

router.get('/', (req, res) => {
    const connected = mongoose.connection.readyState === 1;
    // 503 tells Render the database is not reachable
    res.status(connected ? 200 : 503).json({
        status: connected ? 'ok' : 'unavailable',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        database: connected ? 'connected' : 'disconnected'
    });
});

module.exports = router;
