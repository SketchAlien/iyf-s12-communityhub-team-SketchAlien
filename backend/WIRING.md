# Wiring the database into the API (for whoever owns server.js and app.js)

Slice 11 adds the files below and does not edit the API code, so nothing conflicts.
Once the API exists (Slice 1 setup, Slices 4, 6, 8, 10), add these few lines.

Install: `npm install express mongoose dotenv cors`

### server.js

```js
require('dotenv').config({ quiet: true });
const app = require('./src/app');
const config = require('./src/config');
const connectDB = require('./src/config/database');

for (const name of ['MONGODB_URI', 'JWT_SECRET']) {
    if (!process.env[name]) {
        console.error(`Error: ${name} environment variable is required`);
        process.exit(1);
    }
}

connectDB().then(() => {
    app.listen(config.port, () => console.log(`Server running on port ${config.port}`));
});
```

### src/app.js

```js
const cors = require('cors');
app.use(cors(require('./config/cors')));          // before the routes
app.use('/api/health', require('./routes/health'));
```

**package.json** scripts: `"start": "node server.js"`
