require('dotenv').config({ quiet: true });

const app = require('./src/app');
const config = require('./src/config');
const connectDB = require('./src/config/database');

if (!config.mongoUri) {
    console.error('Error: MONGODB_URI environment variable is required');
    process.exit(1);
}

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    console.error('Error: JWT_SECRET must contain at least 32 characters');
    process.exit(1);
}

connectDB().then(() => {
    app.listen(config.port, () => {
        console.log(`Server running on port ${config.port}`);
    });
});
