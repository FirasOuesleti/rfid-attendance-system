# RFID Attendance System – ISET Béja

Projet : **Système de Gestion d'Assiduité des Étudiants**  
Technologies : ESP32 + MFRC522 + Next.js + Prisma + PostgreSQL

## Structure du projet

- `firmware/` : code ESP32 (PlatformIO) pour lecture RFID et envoi vers API.
- `backend/` : Next.js (API + frontend), Prisma, logique métier.
- `database/` : seed SQL et backups éventuels.
- `infra/` : Docker/Docker Compose (DB + backend).
- `docs/` : documentation (API, déploiement, guide utilisateur).
- `scripts/` : scripts Node (seed, génération de rapports, backup).

## Démarrage rapide (dev)

1. Installer les dépendances backend :

```bash
cd backend
npm install
