# Northstar Learning (LMS)

Northstar is a MERN learning management system. Development is organized into five phases: authentication, course authoring, enrollment and progress, quizzes, and dashboards.

## Phase 1: authentication

The current implementation includes learner signup, login, logout, access token authentication, rotating refresh tokens, role-aware authorization middleware, responsive React authentication pages, and an authenticated dashboard landing page. Public signup always creates a learner. Admin and instructor accounts are provisioned by trusted administration/seed workflows in a later phase.

## Requirements

- Node.js 20 or newer and npm
- Docker Desktop (or a local MongoDB 7 installation)

## Run locally

1. Copy `.env.example` to `.env`. Set two different random secrets of at least 32 characters before production use.
2. Start MongoDB with `docker compose up -d mongo`.
3. Install dependencies with `npm install`.
4. Start the API and client with `npm run dev`.
5. Open `http://localhost:5173`. The API listens at `http://localhost:4000`.

Run the authentication API tests with `npm test`. Tests use an in-memory MongoDB instance and do not use the development database.

## Authentication and security notes

Passwords are hashed with bcrypt. Access tokens are short-lived JWTs returned in the response body and held in memory by the client. Refresh tokens are random opaque values, stored only as SHA-256 hashes in MongoDB, rotated on refresh, and sent using an HttpOnly, SameSite=Lax cookie. HTTPS is required in production so the cookie can use the Secure flag. CORS only allows `CLIENT_ORIGIN`; Helmet, JSON size limits, authentication rate limits, request validation, role checks, and a central JSON error handler are enabled.

Set `NODE_ENV=production`, configure the production MongoDB URI and frontend origin, and provide unique secrets before deployment. Do not commit `.env` files.
