# ToDo-APP (Multi-Tier)

This repository contains a multi-tier ToDo application built by the software team for cloud handover.

Architecture:
- Frontend: React + Vite served by Nginx
- Backend: Node.js + Express REST API
- Database: PostgreSQL

## Repository Structure

- apps/frontend: React web client
- apps/backend: Express API
- db/init.sql: Database schema bootstrap
- docker-compose.yml: Local full-stack orchestration
- docs/DEPLOYMENT_HANDOVER.md: Deployment readiness and handover document

## Quick Start (Local)

Prerequisites:
- Node.js 22+
- npm 10+
- Docker Desktop

1. Install dependencies

```bash
npm install
```

2. Run frontend and backend in dev mode

```bash
npm run dev
```

Frontend runs on http://localhost:5173 and backend on http://localhost:4000.

3. Run full stack with Docker Compose

```bash
docker compose up --build
```

Services:
- frontend: http://localhost:8080
- backend: http://localhost:4000
- postgres: localhost:5432

## Environment Variables

Root defaults are listed in .env.example.

Backend (.env):
- PORT
- DB_HOST
- DB_PORT
- DB_USER
- DB_PASSWORD
- DB_NAME
- DB_SSL
- CORS_ORIGIN

Frontend (.env):
- VITE_API_BASE_URL

## API Endpoints

- GET /health
- GET /api/tasks
- POST /api/tasks
- PATCH /api/tasks/:id
- DELETE /api/tasks/:id

## Build and Run

Build frontend:

```bash
npm run build
```

Run backend:

```bash
npm run start
```

## Deployment Handover

See docs/DEPLOYMENT_HANDOVER.md for production handover details, AWS mapping, readiness review, and go-live checklist.