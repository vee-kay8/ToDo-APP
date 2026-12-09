# ToDo-APP (Multi-Tier, EC2 Deployment Branch)

This branch contains the non-containerized deployment path for EC2-based hosting.

Architecture:
- Frontend: React + Vite static build served by Nginx on EC2
- Backend: Node.js + Express REST API as a systemd service on EC2
- Database: PostgreSQL (RDS recommended)

## Repository Structure

- apps/frontend: React web client
- apps/backend: Express API
- db/init.sql: Database schema bootstrap
- infra/ec2: EC2 deployment templates and bootstrap scripts
- docs/DEPLOYMENT_HANDOVER.md: EC2 deployment readiness and handover document

## Quick Start (Local Developer Run)

Prerequisites:
- Node.js 22+
- npm 10+

1. Install dependencies

```bash
npm install
```

2. Run frontend and backend in dev mode

```bash
npm run dev
```

Frontend runs on http://localhost:5173 and backend on http://localhost:4000.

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

## Build and Run (Production Style)

Build frontend:

```bash
npm run build -w frontend
```

Run backend:

```bash
npm run start -w backend
```

## EC2 Deployment Handover

See docs/DEPLOYMENT_HANDOVER.md for non-containerized EC2 deployment steps, readiness checks, systemd setup, and go-live checklist.