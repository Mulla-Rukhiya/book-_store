# BookStore

A full-stack bookshop built with MongoDB, Express, React, and Node.js. It includes JWT authentication, browsing and filtering, a persistent cart, checkout, reviews, and an admin inventory/order dashboard.

## Local setup

Requires Node.js 20+ and a MongoDB database (local MongoDB or MongoDB Atlas).

```bash
# API
cd backend
copy .env.example .env
npm ci
npm run seed   # optional: creates demo books and accounts
npm start

# Web app (in a second terminal)
cd frontend
copy .env.example .env
npm ci
npm start
```

Set the values in `backend/.env` before starting the API:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=a_long_random_secret
JWT_EXPIRES_IN=7d
PORT=5000
CLIENT_URL=http://localhost:3000
ADMIN_SIGNUP_SECRET=a_separate_long_random_secret
```

For local frontend development, `frontend/.env` should contain:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

## Deployment

This repository is configured for a simple Render + Netlify deployment.

1. Push this repository to GitHub. Do not commit `.env` files.
2. In MongoDB Atlas, create a database user and allow access from your hosting provider.
3. In Render, create a Blueprint from this repository. `render.yaml` creates the API service from `backend`.
4. Add these Render environment variables: `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `ADMIN_SIGNUP_SECRET`, and `CLIENT_URL` (set this after creating the Netlify site).
5. In Netlify, import this repository and select `frontend` as the base directory. The included `frontend/netlify.toml` builds the React app and redirects SPA routes correctly.
6. In Netlify, set `REACT_APP_API_URL` to `https://your-render-api.onrender.com/api`, then redeploy.
7. Update Render `CLIENT_URL` to the exact Netlify site URL. For a custom domain, include both URLs separated by commas.

The deployed API health check is available at `/api/health`.

## Demo data

`npm run seed` in `backend` removes existing data and creates sample books plus these development-only accounts:

- Admin: `admin@bookstore.com` / `admin123`
- User: `user@bookstore.com` / `user1234`

Do not run the seed command against production data.

## Production checks

```bash
cd backend && npm ci
cd ../frontend && npm ci && npm run build
```

## Security notes

- Keep all environment files and secrets out of Git.
- Generate long, unique values for `JWT_SECRET` and `ADMIN_SIGNUP_SECRET`.
- The API recalculates prices and validates stock at checkout; it does not trust totals from the browser.
