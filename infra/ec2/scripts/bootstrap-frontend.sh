#!/usr/bin/env bash
set -euo pipefail

APP_DIR=/opt/todo-app
WEB_ROOT=/var/www/todo-frontend

if [[ ! -d "$APP_DIR" ]]; then
  echo "Expected application at $APP_DIR"
  exit 1
fi

cd "$APP_DIR"

npm ci
npm run build -w frontend

sudo mkdir -p "$WEB_ROOT"
sudo rm -rf "$WEB_ROOT/dist"
sudo cp -R apps/frontend/dist "$WEB_ROOT/dist"

sudo cp infra/ec2/nginx/todo-frontend.conf /etc/nginx/conf.d/todo-frontend.conf
sudo nginx -t
sudo systemctl restart nginx
sudo systemctl status nginx --no-pager
