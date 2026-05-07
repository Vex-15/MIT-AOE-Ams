# AMS Server

Backend API for the AMS (Attendance Management System), built with Node.js, Express, and MongoDB.

## Tech Stack

- Node.js
- Express
- MongoDB with Mongoose
- JWT Authentication
- Cookie-based auth sessions
- Helmet, CORS, and rate limiting for security

## Prerequisites

- Node.js 18+
- npm 9+
- MongoDB Atlas URI or local MongoDB instance

## Environment Variables

Create a `.env` file in this folder using `.env.example` as a base.

Required:

- `MONGO_URI`
- `JWT_SECRET`

Recommended:

- `JWT_REFRESH_SECRET`
- `JWT_ACCESS_EXPIRES_IN` (example: `15m`)
- `JWT_REFRESH_EXPIRES_IN` (example: `7d`)
- `CLIENT_ORIGIN` (example: `http://localhost:5173`)
- `PORT` (default: `5000`)
- `NODE_ENV` (`development` or `production`)

## Installation

```bash
npm install
```

## Run in Development

```bash
npm run dev
```

## Run in Production

```bash
npm start
```

## Data Migration

```bash
npm run migrate:profile
```

## Health Check

- `GET /api/health`

## Main API Route Groups

- `/api/auth`
- `/api/students`
- `/api/teacher`
- `/api/admin`
- `/api/attendance`
- `/api/analytics`
- `/api/search`
- `/api/advanced`
- `/api/profile`

## Security and Middleware

- Helmet for secure HTTP headers
- CORS restricted by `CLIENT_ORIGIN`
- Global and auth-specific rate limits
- Cookie parser and JSON body parsing
- Protected routes using JWT middleware

## Project Structure

```text
config/         Database configuration
controllers/    Route handlers
middleware/     Auth and validation middleware
models/         Mongoose models
routes/         Express route modules
scripts/        Utility and migration scripts
services/       Business/service helpers
validators/     Request validation schemas
server.js       Application entry point
```

## Deployment Note

In production mode, the server can serve the built React app from `../client/dist`.
