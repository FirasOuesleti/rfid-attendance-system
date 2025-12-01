#!/usr/bin/env bash
# ------------------------------------------------------------
# Main launcher for the RFID Attendance System (local dev)
# Usage (from Git Bash):
#   ./run_project.sh
# ------------------------------------------------------------

set -euo pipefail

# Resolve ROOT_DIR to the directory of this script
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "==============================================="
echo "  RFID Attendance System - Local Launcher"
echo "==============================================="

# 1) Start Docker services (Postgres + backend container)
echo "[1/4] Starting Docker services (DB + backend)..."
cd "$ROOT_DIR/infra"
docker compose up -d

# 2) Ensure backend deps are installed
echo "[2/4] Ensuring backend dependencies are installed..."
cd "$ROOT_DIR/backend"

if [ ! -d "node_modules" ]; then
  echo " -> node_modules not found, running npm install..."
  npm install
else
  echo " -> node_modules already present, skipping npm install."
fi

# 3) Run Prisma migrations + seed against the Docker DB
echo "[3/4] Running Prisma migrations + seed..."

# DATABASE_URL in backend/.env must point to:
# postgresql://postgres:postgres@localhost:5432/attendance_db
npx prisma migrate dev --name init || true
npx prisma generate
npm run seed || true

# 4) Info about access
echo "[4/4] System is ready."

echo
echo "Backend (Next.js) is running in Docker on: http://localhost:3000"
echo "PostgreSQL is running in Docker on:      localhost:5432 (db = attendance_db)"
echo
echo "Default accounts (from seed):"
echo "  - Admin:    admin@example.com / admin123"
echo "  - Teacher:  teacher@example.com / teacher123"
echo "  - Student:  student@example.com / student123"
echo
echo "ESP32 firmware must be flashed separately, but it can now"
echo "call the API at: http://<IP_PC>:3000/api/attendance/mark"
echo
echo "To stop everything:"
echo "  cd infra && docker compose down"
echo
