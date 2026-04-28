-- Migration 001 : Création de la table users
-- Appliquée le : automatique via migrate.js

CREATE TABLE IF NOT EXISTS users (
  id       SERIAL PRIMARY KEY,
  email    VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
