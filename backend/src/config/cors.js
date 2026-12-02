// CORS: only the frontend (local or deployed) may call the API (Task 23.3).
const config = require('./index');

const allowedOrigins = [
    'http://localhost:5173', // Vite dev
    'http://localhost:3000', // Local
    config.frontendUrl       // Production (FRONTEND_URL)
].filter(Boolean);

module.exports = {
    origin: (origin, callback) => {
        // no origin = curl, Postman, mobile apps
        if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
        const error = new Error('Not allowed by CORS');
        error.statusCode = 403;
        callback(error);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization']
};
