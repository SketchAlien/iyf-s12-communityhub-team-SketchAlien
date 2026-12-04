# Database and deployment (Slice 11)

Atlas project **CommunityHub**, cluster **communityhub** (free, Frankfurt).

## 1. Database access (once)

In <https://cloud.mongodb.com> open CommunityHub:

1. **Database Access > Add new database user**: username and strong password, read and write access.
2. **Network Access > Add IP Address**: `0.0.0.0/0` so Render can connect (the lesson allows it, so the password must be strong).
3. **Database > Connect > Drivers**: copy the connection string.

## 2. Run locally

```bash
cd backend
npm install
cp .env.example .env     # Windows PowerShell: copy .env.example .env
```

Put the connection string in `MONGODB_URI` (your password, and `/community-hub` before the `?`), then `npm start`.
Expected: `MongoDB Connected`, and `/api/health` shows `"database": "connected"`.
Never commit `.env`.

## 3. Deploy the API (Render)

1. <https://render.com>, sign in with GitHub, **New > Blueprint**, choose the team repository (it reads `render.yaml`).
2. Enter `MONGODB_URI`. Leave `FRONTEND_URL` empty until the frontend is live.
3. Open `https://<service>.onrender.com/api/health`.
Free plan: sleeps after 15 minutes idle, about a minute to wake. <https://render.com/docs/free>

## 4. Deploy the frontend (Vercel)

1. <https://vercel.com>, sign in with GitHub, **New Project**, import the repository.
2. Framework **Vite**, Root Directory `frontend`, Build `npm run build`, Output `dist`.
3. Environment variable: `VITE_API_URL=https://<service>.onrender.com`  (no `/api`: the frontend adds it)
4. Deploy, then set `FRONTEND_URL` on Render to the Vercel address (no final `/`) so CORS allows it.

## If something fails

| Message | Check |
| --- | --- |
| `bad auth` | Username or password in `MONGODB_URI` |
| Connection times out | Atlas Network Access list |
| CORS error in browser | `FRONTEND_URL` exactly matches the frontend address |
| Render build fails | `backend/package.json` needs a `start` script |
