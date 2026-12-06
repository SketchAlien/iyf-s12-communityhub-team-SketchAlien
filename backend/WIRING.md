# Backend wiring

`server.js` loads environment variables, validates `MONGODB_URI` and `JWT_SECRET`, connects to MongoDB, and starts the Express app in `src/app.js`.

The app mounts these API routes:

- `/api/auth` for registration and login
- `/api/listings` for public listing reads and authenticated landlord writes
- `/api/profiles` for public, sanitized reads and authenticated profile creation
- `/api/comments` for public reads and authenticated comment creation
- `/api/health` for service and database health

Login returns a signed JWT. Send it on protected requests as `Authorization: Bearer <token>`. The API verifies the token and reloads the account from MongoDB before applying role and ownership checks. Profile contact fields are returned only to the authenticated user whose account is linked to that profile; legacy profiles without an account link remain sanitized.

Configure local values in `backend/.env`; never commit that file. `backend/.env.example` lists the required variables.
