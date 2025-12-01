# System Overview – Système de Gestion d'Assiduité

## 1. Contexte

Projet : **Système de Gestion d'Assiduité des Étudiants**  
Institution : ISET Béja – Département Mécanique

Objectif : Automatiser le suivi des présences via badges RFID, avec :
- suivi temps réel,
- dashboards web (admin, enseignant, étudiant),
- export de rapports.

## 2. Architecture globale

- **ESP32 + MFRC522**
  - Lecture des UIDs RFID des badges étudiants.
  - Connexion WiFi.
  - Envoi des événements de présence vers l’API backend.

- **Backend (Next.js + Prisma + PostgreSQL)**
  - API REST (App Router /api).
  - Authentification JWT.
  - Gestion de la base de données relationnelle.
  - Génération de rapports d’assiduité.

- **Frontend (Next.js)**
  - Interface web responsive.
  - Tableau de bord admin.
  - Vue enseignant (classes, présences).
  - Vue étudiant (historique de ses présences).

## 3. Flux principal

1. L’étudiant badge sa carte devant le lecteur RFID.
2. L’ESP32 lit l’UID, construit un JSON `rfidUid + deviceId + courseId` et envoie un POST vers `/api/attendance/mark`.
3. L’API identifie l’étudiant à partir de `rfidUid` et associe la présence au cours (courseId).
4. L’enregistrement est stocké en base (`Attendance`).
5. Le dashboard admin / enseignant / étudiant lit les données via les endpoints `/api/admin/dashboard`, `/api/attendance/student/:id`, etc.

## 4. Technologies

- **Microcontrôleur** : ESP32 (PlatformIO, framework Arduino).
- **Lecteur RFID** : MFRC522 (SPI).
- **Backend** : Next.js 14, TypeScript, Prisma 6, PostgreSQL.
- **Frontend** : React (App Router), Tailwind-like classes.
- **Auth** : JWT (jsonwebtoken + bcryptjs).
