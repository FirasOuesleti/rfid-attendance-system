"""
run_project.py

Main launcher for the RFID Attendance System (local development).

Usage:
    python run_project.py

What it does:
  1) Start Docker services (PostgreSQL + backend container) via infra/docker-compose.yml
  2) Ensure backend dependencies are installed (npm install if needed)
  3) Run Prisma migrations + generate client
  4) Run seed script to create admin/teacher/student/module/course

Prerequisites:
  - Docker Desktop installed and running
  - Node.js + npm installed
  - In backend/.env, DATABASE_URL must point to the Docker DB, e.g.:
        DATABASE_URL="postgresql://postgres:postgres@localhost:5432/attendance_db"
"""

import os
import subprocess
import sys
from pathlib import Path


ROOT_DIR = Path(__file__).resolve().parent
INFRA_DIR = ROOT_DIR / "infra"
BACKEND_DIR = ROOT_DIR / "backend"


def run(cmd, cwd=None):
    """
    Run a command as a subprocess and stream output.
    Raise an exception if the command fails.
    """
    print(f"\n>>> Running: {' '.join(cmd)}")
    print(f"    in: {cwd or os.getcwd()}")
    result = subprocess.run(cmd, cwd=cwd, shell=False)
    if result.returncode != 0:
        raise RuntimeError(f"Command failed with exit code {result.returncode}: {' '.join(cmd)}")


def check_prerequisites():
    """Basic checks for Docker and npm presence."""
    print("Checking prerequisites...")

    for prog in ["docker", "npm"]:
        try:
            subprocess.run([prog, "--version"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        except FileNotFoundError:
            print(f"ERROR: '{prog}' is not installed or not in PATH.")
            print("Please install it, then re-run: python run_project.py")
            sys.exit(1)

    print("✓ Docker and npm seem available.")


def start_docker_services():
    """
    Start Docker services defined in infra/docker-compose.yml:
    - PostgreSQL (attendance_db)
    - backend Next.js container
    """
    print("\n[1/4] Starting Docker services (DB + backend) ...")
    if not INFRA_DIR.exists():
        print(f"ERROR: infra directory not found at {INFRA_DIR}")
        sys.exit(1)

    # Equivalent to: cd infra && docker compose up -d
    run(["docker", "compose", "up", "-d"], cwd=str(INFRA_DIR))
    print("✓ Docker services started (or already running).")


def ensure_backend_dependencies():
    """
    Ensure backend/node_modules exists; if not, run npm install.
    """
    print("\n[2/4] Ensuring backend dependencies (npm install) ...")

    if not BACKEND_DIR.exists():
        print(f"ERROR: backend directory not found at {BACKEND_DIR}")
        sys.exit(1)

    node_modules = BACKEND_DIR / "node_modules"
    if node_modules.exists():
        print("✓ node_modules already present, skipping npm install.")
    else:
        print("node_modules not found, running npm install (first time, may take a while)...")
        run(["npm", "install"], cwd=str(BACKEND_DIR))
        print("✓ npm install completed.")


def run_prisma_migrations_and_seed():
    """
    Run Prisma migrate, generate and seed against the Docker Postgres DB.
    """
    print("\n[3/4] Running Prisma migrations + generate + seed ...")

    # It is expected that backend/.env has the proper DATABASE_URL
    # pointing to the Docker DB on localhost:5432.
    try:
        # Migrations (if already applied, Prisma will say "Database is up to date")
        run(["npx", "prisma", "migrate", "dev", "--name", "init"], cwd=str(BACKEND_DIR))
    except RuntimeError as e:
        # In dev, it's okay if the migration has already been run; Prisma handles that.
        print(f"Note: prisma migrate returned a non-zero exit code: {e}")
        print("Continuing with prisma generate...")

    # Generate client
    run(["npx", "prisma", "generate"], cwd=str(BACKEND_DIR))

    # Seed (if it fails because data already exists, it's not critical)
    try:
        run(["npm", "run", "seed"], cwd=str(BACKEND_DIR))
    except RuntimeError as e:
        print(f"Note: npm run seed failed (maybe data already seeded): {e}")
        print("Continuing anyway.")


def print_summary():
    """
    Print final status + how to access the system.
    """
    print("\n[4/4] System is ready.")
    print("\n===============================================")
    print(" RFID Attendance System – Local Environment")
    print("===============================================\n")
    print("Backend (Next.js API + dashboards):")
    print("  -> http://localhost:3000\n")
    print("PostgreSQL (Docker):")
    print("  -> host: localhost")
    print("  -> port: 5432")
    print("  -> user: postgres")
    print("  -> password: postgres")
    print("  -> database: attendance_db\n")
    print("Default accounts (from seed):")
    print("  - Admin:    admin@example.com / admin123")
    print("  - Teacher:  teacher@example.com / teacher123")
    print("  - Student:  student@example.com / student123\n")
    print("ESP32 firmware should call the API at:")
    print("  http://<IP_OF_THIS_PC>:3000/api/attendance/mark\n")
    print("To stop Docker services:")
    print(f"  cd {INFRA_DIR}")
    print("  docker compose down\n")


def main():
    print("===============================================")
    print("  RFID Attendance System - Python Launcher")
    print("===============================================\n")

    check_prerequisites()
    start_docker_services()
    ensure_backend_dependencies()
    run_prisma_migrations_and_seed()
    print_summary()


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\nInterrupted by user, exiting.")
        sys.exit(0)
    except Exception as exc:
        print(f"\nFATAL ERROR: {exc}")
        sys.exit(1)
