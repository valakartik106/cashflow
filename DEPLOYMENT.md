# Deploy CashFlow

CashFlow uses two Vercel projects from this GitHub repository and one MongoDB Atlas database. Deploy the backend first, then the frontend.

## 1. Create the database

Create a MongoDB Atlas Free cluster and a database user. Copy its application connection string and include a database name such as `cashflow` in the URI. The backend needs this as `MONGO_URI`. Vercel functions use changing outbound IP addresses, so configure Atlas Network Access to allow the deployment to connect. Keep the database password and connection string only in Vercel environment variables, never in GitHub.

[Atlas Free cluster setup](https://www.mongodb.com/docs/atlas/tutorial/deploy-free-tier-cluster/) · [Atlas and Vercel networking](https://www.mongodb.com/docs/atlas/reference/partner-integrations/vercel/)

## 2. Deploy the backend on Vercel

Import this repository as a new Vercel project. Set its **Root Directory** to `backend`. Vercel detects the root `server.js` Express app. Add these environment variables before deployment:

| Name | Value |
| --- | --- |
| `MONGO_URI` | Atlas application connection string |
| `JWT_SECRET` | A long, random secret unique to this deployment |

Deploy and check `https://YOUR-BACKEND-DOMAIN/api/v1/health`. It should return `{"status":"ok"}`. The health route checks the database connection.

The backend's `vercel.json` schedules a weekly request to the health route. That route runs a MongoDB `ping` command, so an otherwise unused Atlas Free cluster receives database activity. The schedule does not keep a Vercel function continuously running; a first request after idle time can still be slower. Check the schedule's run history in Vercel and Atlas's email notices, since a failed scheduled request will not keep a paused cluster available.

[Vercel Express deployment](https://vercel.com/docs/frameworks/backend/express)

## 3. Deploy the frontend on Vercel

Import the **same** repository as a second Vercel project. Set its **Root Directory** to `frontend`. Use the Vite build command `npm run build` and output directory `dist`. Add this environment variable before deployment:

| Name | Value |
| --- | --- |
| `VITE_SERVER_URL` | Backend URL, such as `https://YOUR-BACKEND-DOMAIN` (no trailing slash) |

Deploy and open the frontend URL. Once it exists, set `CLIENT_URL` in the **backend** project's environment variables to the exact frontend origin, such as `https://YOUR-FRONTEND-DOMAIN`, and redeploy the backend. This limits browser requests to the frontend site.

[Vercel monorepo setup](https://vercel.com/docs/monorepos)

## 4. Check the deployed app

Open the frontend, sign up with a test account and profile image, add an income and expense, refresh, and check that both entries persist. Test the income download. The profile image is stored in MongoDB GridFS, so it survives Vercel function restarts.

Keep the real `.env` files local. They are ignored by Git. `.env.example` files document local setup and contain no credentials.
