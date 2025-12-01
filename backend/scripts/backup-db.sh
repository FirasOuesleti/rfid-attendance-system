#!/usr/bin/env bash
# scripts/backup-db.sh

set -e

# Variables à adapter
DB_NAME="attendance_db"
DB_USER="postgres"
DB_HOST="localhost"
DB_PORT="5432"

TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_DIR="../database/backup"
BACKUP_FILE="${BACKUP_DIR}/backup_${DB_NAME}_${TIMESTAMP}.sql"

mkdir -p "${BACKUP_DIR}"

echo "Backing up database ${DB_NAME} to ${BACKUP_FILE}..."
PGPASSWORD=postgres pg_dump -h "${DB_HOST}" -p "${DB_PORT}" -U "${DB_USER}" -F p "${DB_NAME}" > "${BACKUP_FILE}"

echo "Backup completed."
