#!/usr/bin/env bash
set -euo pipefail

APP_DIR=/opt/todo-app

if [[ ! -d "$APP_DIR" ]]; then
  echo "Expected application at $APP_DIR"
  exit 1
fi

cd "$APP_DIR"

npm ci

if [[ ! -f apps/backend/.env ]]; then
  cp apps/backend/.env.example apps/backend/.env
  echo "Created apps/backend/.env from template. Update DB credentials before start."
fi

sudo cp infra/ec2/systemd/todo-backend.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable todo-backend
sudo systemctl restart todo-backend
sudo systemctl status todo-backend --no-pager
