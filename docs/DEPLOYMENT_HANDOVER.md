# Deployment Handover and Readiness Review

Date: 2026-12-08  
From: Software Team  
To: Cloud/DevOps Engineer

## 1) Executive Summary

The multi-tier ToDo application is ready for cloud deployment. The software team is handing over:
- A non-containerized frontend service (React build artifacts served by Nginx on EC2)
- A non-containerized backend API service (Express as a systemd process on EC2)
- A PostgreSQL schema initialization script
- EC2 bootstrap templates and service definitions
- Environment variable contract and operational readiness notes

## 2) Application Overview

Business function:
- Users create, view, update, and delete ToDo tasks.

Tiers:
- Presentation tier: frontend web app
- Application tier: backend REST API
- Data tier: PostgreSQL database

## 3) Source Artifacts

- apps/frontend
- apps/backend
- db/init.sql
- infra/ec2/nginx/todo-frontend.conf
- infra/ec2/systemd/todo-backend.service
- infra/ec2/scripts/bootstrap-backend.sh
- infra/ec2/scripts/bootstrap-frontend.sh
- .env.example

## 4) Runtime Contracts

Backend service:
- Port: 4000
- Health check: GET /health
- Dependencies: PostgreSQL reachable via DB_* env vars

Frontend service:
- Nginx on port 80 or 443
- Static output from apps/frontend/dist
- Runtime endpoint target compiled via VITE_API_BASE_URL

Database:
- PostgreSQL 17
- Table initialized from db/init.sql (tasks)

## 5) API Contract (Backend)

- GET /health
  - 200 when API and DB connection are healthy

- GET /api/tasks
  - Returns array of tasks ordered by created_at descending

- POST /api/tasks
  - Request: { title: string, description?: string }
  - Response: created task

- PATCH /api/tasks/:id
  - Request: partial task fields (title, description, completed)
  - Response: updated task

- DELETE /api/tasks/:id
  - Response: 204 No Content

## 6) Security and Config Notes

Current code-level controls:
- Helmet enabled
- CORS configurable via CORS_ORIGIN
- Input checks for required title field

Cloud hardening expected from DevOps:
- Store DB credentials in AWS Secrets Manager
- Restrict security groups (ALB -> app, app -> DB)
- Enforce TLS at ALB and between services where required
- Use private subnets for backend and DB

## 7) AWS Deployment Mapping (Recommended)

- Frontend EC2 instance:
  - Nginx serving React build artifacts
  - Can be public behind ALB or directly internet-facing (not recommended for production)

- Backend EC2 instance:
  - Node.js service managed by systemd
  - Prefer private subnet behind ALB

- Database:
  - Amazon RDS PostgreSQL (Multi-AZ preferred for production)

- Configuration and secrets:
  - SSM Parameter Store for non-secret config
  - Secrets Manager for DB credentials

- Observability:
  - CloudWatch agent or journald shipping for EC2 logs
  - ALB access logs enabled
  - CloudWatch alarms on 5xx, latency, EC2 CPU/memory, and DB connections

## 8) Networking Expectations

Recommended:
- Public subnets: ALB
- Private subnets: backend EC2, RDS
- NAT gateway for outbound private subnet traffic if needed
- Security group rules:
  - Internet -> ALB 443
  - ALB -> frontend EC2 (80/443)
  - ALB -> backend EC2 (4000 or app port)
  - Backend SG -> RDS SG on 5432

## 9) Readiness Checklist

Application readiness:
- [x] Frontend build succeeds
- [x] Backend starts with env vars
- [x] Health endpoint implemented
- [x] CRUD endpoints implemented
- [x] DB schema script provided
- [x] EC2 Nginx and systemd templates provided

Cloud readiness (to be completed by DevOps):
- [ ] Secrets and parameter configuration in AWS
- [ ] IAM instance profiles and least-privilege policy
- [ ] VPC/subnet/security group provisioning
- [ ] ALB listeners, target groups, health checks
- [ ] RDS provisioning and connectivity validation
- [ ] DNS and certificate setup (Route 53 + ACM)
- [ ] Monitoring, alarms, and log retention policies

## 10) Smoke Test Plan (Post-Deploy)

1. Open frontend URL and verify app loads.
2. Create a task and confirm it appears.
3. Mark task complete and verify status change.
4. Delete task and verify removal.
5. Hit backend /health endpoint and verify 200.
6. Validate backend logs for request traces and no startup errors.

## 11) Rollback Plan

If deployment fails or regressions appear:
1. Revert to previous frontend artifact directory on frontend EC2.
2. Restart backend to previous release directory and service version.
3. If schema change is involved, perform DB rollback from snapshot/backup strategy.
4. Re-run smoke tests on rolled-back version.

## 12) Known Limitations and Next Enhancements

Known limitations:
- Authentication/authorization is not implemented.
- No rate limiting yet.
- No migration framework; schema bootstrapped with init.sql.

Recommended enhancements:
- Add JWT/OIDC auth and role-based access.
- Add API rate limiting and WAF integration.
- Add automated integration tests in CI/CD.
- Add blue/green EC2 ASG deployment strategy and canary checks.

## 13) EC2 Deployment Procedure

### A. Backend EC2

1. Copy source to backend instance and install dependencies:

```bash
cd /opt/todo-app
npm ci
npm run build -w frontend
```

2. Configure backend environment file:

```bash
cp apps/backend/.env.example apps/backend/.env
# Edit apps/backend/.env with RDS endpoint and credentials
```

3. Install systemd unit:

```bash
sudo cp infra/ec2/systemd/todo-backend.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable todo-backend
sudo systemctl start todo-backend
sudo systemctl status todo-backend
```

4. Verify health:

```bash
curl http://localhost:4000/health
```

### B. Frontend EC2

1. Build frontend artifacts:

```bash
cd /opt/todo-app
npm ci
npm run build -w frontend
```

2. Copy build output to Nginx web root:

```bash
sudo mkdir -p /var/www/todo-frontend
sudo cp -R apps/frontend/dist /var/www/todo-frontend/
```

3. Install Nginx config:

```bash
sudo cp infra/ec2/nginx/todo-frontend.conf /etc/nginx/conf.d/todo-frontend.conf
sudo nginx -t
sudo systemctl restart nginx
```

### C. Database Initialization

Run once against PostgreSQL target:

```bash
psql -h <db-host> -U <db-user> -d <db-name> -f db/init.sql
```

## 14) Final Handover Note

The software team considers this build ready for infrastructure deployment with the above cloud controls applied. If you want, we can next produce AWS IaC-targeted variables and service manifests aligned to your chosen stack (ECS/Fargate, EKS, or EC2-based deployment).
