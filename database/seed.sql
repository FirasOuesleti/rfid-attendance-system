-- database/seed.sql
-- Exemple de seed SQL brut (facultatif, tu peux utiliser seed.ts à la place).

-- ATTENTION : password_hash doit être un hash bcrypt valide.
-- Ici, mets un vrai hash bcrypt généré depuis ton backend ou un outil.

-- Exemple pour un admin (à adapter avec un vrai hash) :
INSERT INTO "User" (email, passwordHash, role, "createdAt")
VALUES ('admin@example.com', '$2a$10$REPLACE_WITH_BCRYPT_HASH', 'ADMIN', NOW());

-- Exemple pour un enseignant et un étudiant seront créés plutôt via scripts/seed.ts
