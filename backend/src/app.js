const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors(require('./config/cors')));
app.use(express.json());

app.use('/api/health', require('./routes/health'));
app.use('/api/auth', require('../routes/auth'));
app.use('/api/listings', require('../routes/listings'));
app.use('/api/profiles', require('../routes/profiles'));
app.use('/api/comments', require('../routes/comments'));

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

app.use((error, req, res, next) => {
    console.error(error);
    if (error.name === 'ValidationError' || error.name === 'CastError') {
        return res.status(400).json({
            success: false,
            message: error.message || 'Invalid request data'
        });
    }

    return res.status(error.statusCode || 500).json({
        success: false,
        message: error.statusCode && error.statusCode < 500
            ? error.message
            : 'Internal server error'
    });
});

module.exports = app;
