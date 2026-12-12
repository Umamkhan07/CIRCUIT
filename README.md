# CIRCUIT — Student Project Collaboration

## Run locally
Start MongoDB, then run `npm run dev` in `backend` and `frontend`. Open http://localhost:5173.

The backend reads `backend/.env`. It requires `MONGO_URI`, `PORT`, and a private `JWT_SECRET` (at least 32 random characters). `CLIENT_ORIGIN` defaults to http://localhost:5173. Do not commit `.env` or share its JWT secret.

## Accounts and access
Register as a Student to discover projects, apply, and track application status. Register as a Project Creator to publish projects, manage tasks, and review applications. Passwords are hashed with Node.js scrypt and sessions use seven-day JWTs. The API checks project ownership before creator changes.

Existing projects remain discoverable. They have no owner until newly created by a signed-in creator, so their management controls are restricted.

## Deployment (Vercel + MongoDB Atlas)

This repository deploys as two Vercel projects: one for the React site and one for the Express API. Vercel supports Express directly. A MongoDB Atlas cluster is required because Vercel cannot connect to your local MongoDB.

1. Import this GitHub repository into Vercel twice. For the API project set **Root Directory** to `backend`; for the website project set it to `frontend`. Leave Vercel's detected framework/build settings in place (Express for the API, Vite for the site).
2. Create an Atlas cluster and database user. Add `0.0.0.0/0` to the Atlas IP access list so Vercel's dynamic IPs can connect. Use a strong, unique database password. Atlas warns that this permits connection attempts from any IP, so never expose the database URI or credentials.
3. In the API Vercel project, add `MONGO_URI` (Atlas connection URI with the database name `circuit`), `JWT_SECRET` (a new private random value of at least 32 characters), and `CLIENT_ORIGIN` (temporarily `http://localhost:5173`). Add them to Production and Preview as needed. Never commit these values to GitHub.
4. Deploy the API and copy its Vercel URL. Check `<API URL>/api/health` and confirm it returns `{"status":"ok","app":"CIRCUIT API"}`.
5. In the website Vercel project, set `VITE_API_URL` to `<API URL>/api`, then deploy the site.
6. Copy the site URL into the API project's `CLIENT_ORIGIN` and redeploy the API. Test registration, login, project discovery, and role-specific actions.

Vercel Express deployment: https://vercel.com/docs/frameworks/backend/express. Atlas Vercel integration and its dynamic-IP requirement: https://www.mongodb.com/docs/atlas/reference/partner-integrations/vercel/. Atlas notes that a `/0` entry allows access from anywhere: https://www.mongodb.com/docs/atlas/security/ip-access-list/. A new Atlas database starts empty; local MongoDB records are not copied automatically.
