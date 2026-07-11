# Redis + Node Backend

This project is a Node.js backend that demonstrates how Redis can be used for caching, rate limiting, and background job processing with MongoDB.

## What I built in this project

- A REST API with Express for creating and fetching users
- Redis-based caching for the `/get-with-redis` endpoint
- Rate limiting using Redis to restrict repeated requests from the same IP
- A BullMQ email queue that processes background jobs asynchronously
- MongoDB integration for storing user records
- Docker support for running Redis locally

## Project structure

- `phase1/index.js` - main Express server and API routes
- `phase1/db/db.js` - MongoDB connection setup
- `phase1/model/user.model.js` - User model
- `phase1/middleware/rateLimit.js` - Redis-based rate limiting middleware
- `phase1/queue/queue.js` - BullMQ queue setup
- `phase1/queue/worker.js` - background worker for sending emails
- `phase1/lib/sendEmail.js` - simulated email sending logic

## Run locally

1. Install dependencies:
   ```bash
   cd phase1
   npm install
   ```
2. Copy the example environment file and update it:
   ```bash
   cp .env.example .env
   ```
3. Start Redis locally:
   ```bash
   docker compose up -d redis
   ```
4. Start the app:
   ```bash
   npm run dev
   ```
5. Start the worker in another terminal:
   ```bash
   cd phase1
   node queue/worker.js
   ```

## Build with Docker

```bash
cd phase1
docker build -t redis-node-app .
docker run -p 5000:5000 --env-file .env redis-node-app
```

## Deploy to GitHub

1. Create a GitHub repository.
2. Run:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin <your-repo-url>
   git push -u origin main
   ```
3. Deploy the code to a hosting service such as Render, Railway, Fly.io, or a VPS.
4. Set the environment variables on the hosting platform:
   - PORT
   - MONGO_URI
   - REDIS_URL

> GitHub itself does not host a Node server like this for free in the same way as a static site. For this app, use a platform that supports Node.js and external services like Redis and MongoDB.
