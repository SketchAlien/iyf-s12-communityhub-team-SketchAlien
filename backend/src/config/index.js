// One place that reads environment variables (Task 23.4).
module.exports = {
    port: process.env.PORT || 3000,
    nodeEnv: process.env.NODE_ENV || 'development',
    mongoUri: process.env.MONGODB_URI,
    frontendUrl: process.env.FRONTEND_URL
};
