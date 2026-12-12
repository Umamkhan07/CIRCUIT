# CIRCUIT — Student Project Collaboration

## Run locally
Start MongoDB, then run `npm run dev` in `backend` and `frontend`. Open http://localhost:5173.

The backend reads `backend/.env`. It requires `MONGO_URI`, `PORT`, and a private `JWT_SECRET` (at least 32 random characters). `CLIENT_ORIGIN` defaults to http://localhost:5173. Do not commit `.env` or share its JWT secret.

## Accounts and access
Register as a Student to discover projects, apply, and track application status. Register as a Project Creator to publish projects, manage tasks, and review applications. Passwords are hashed with Node.js scrypt and sessions use seven-day JWTs. The API checks project ownership before creator changes.

Existing projects remain discoverable. They have no owner until newly created by a signed-in creator, so their management controls are restricted.

## Deployment (Render + Vercel + MongoDB Atlas)

1. Push this project to a GitHub repository. `.env`, `node_modules`, and build output are excluded by `.gitignore`.
2. Create a MongoDB Atlas cluster and database user. Use the cluster connection string as `MONGO_URI`; add the Render service's outbound IP ranges to the Atlas IP access list after creating the Render service.
3. In Render, create a Blueprint from the repo and select `render.yaml`. It builds from `backend`, runs `npm ci` and `npm start`, and generates a JWT secret. Supply `MONGO_URI` and a temporary `CLIENT_ORIGIN` such as `http://localhost:5173` on first setup. Once deployed, copy the API URL.
4. In Vercel, import the same repository and set its Root Directory to `frontend`. Add `VITE_API_URL` with the API URL plus `/api` (for example, `https://circuit-api.onrender.com/api`), then deploy.
5. Copy the Vercel site URL into Render's `CLIENT_ORIGIN`, save and redeploy. Confirm the API health endpoint at `<API URL>/api/health` and test sign-up/login on the Vercel site.

The Render Blueprint uses its free web-service plan. Free Render web services spin down after 15 minutes without traffic and can take about a minute to wake. A new Atlas database starts empty; local MongoDB records are not copied automatically. See [Render free service limitations](https://render.com/docs/free), [Render Blueprint configuration](https://render.com/docs/blueprint-spec), [Vercel Vite deployment](https://vercel.com/docs/frameworks/frontend/vite), and [Atlas connection requirements](https://www.mongodb.com/docs/atlas/troubleshoot-connection/).

