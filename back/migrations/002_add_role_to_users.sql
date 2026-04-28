-- Migration 002 : Ajout de la colonne role à la table users
-- Appliquée le : automatique via migrate.js

ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(20) DEFAULT 'user';

-- Mettre à jour le premier utilisateur comme super_admin par défaut si possible
UPDATE users SET role = 'super_admin' WHERE id = (SELECT id FROM users ORDER BY id ASC LIMIT 1);
