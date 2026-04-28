-- ====================================================
-- Script SQL — Gestion des Ventes
-- Base de données: ventes_db
-- ====================================================

-- Créer la base de données (à exécuter séparément si elle n'existe pas)
-- CREATE DATABASE ventes_db;

-- ====================================================
-- Table: users
-- ====================================================
CREATE TABLE IF NOT EXISTS users (
  id       SERIAL PRIMARY KEY,
  email    VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL
);

-- ====================================================
-- Table: ventes
-- ====================================================
CREATE TABLE IF NOT EXISTS ventes (
  id          SERIAL PRIMARY KEY,
  num_produit VARCHAR(50)    NOT NULL,
  design      VARCHAR(100)   NOT NULL,
  prix        NUMERIC(10, 2) NOT NULL,
  quantite    INTEGER        NOT NULL,
  montant     NUMERIC(10, 2) NOT NULL
);

-- ====================================================
-- Utilisateur administrateur de test
-- Email : admin@ventes.com
-- Mot de passe : admin123
-- (hash bcrypt généré avec saltRounds=10)
-- ====================================================
INSERT INTO users (email, password)
VALUES (
  'admin@ventes.com',
  '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'
)
ON CONFLICT (email) DO NOTHING;

-- ====================================================
-- Données de démonstration pour les ventes
-- ====================================================
INSERT INTO ventes (num_produit, design, prix, quantite, montant) VALUES
  ('PRD-001', 'Laptop Dell XPS 15',         1299.99, 3,  3899.97),
  ('PRD-002', 'Clavier Mécanique Logitech',   89.99, 10,  899.90),
  ('PRD-003', 'Écran Samsung 27 pouces',      349.99, 5, 1749.95),
  ('PRD-004', 'Souris Razer DeathAdder',       59.99, 15,  899.85),
  ('PRD-005', 'Casque Sony WH-1000XM5',       279.99, 7, 1959.93),
  ('PRD-006', 'Webcam Logitech C920',          79.99, 8,  639.92),
  ('PRD-007', 'Disque SSD Samsung 1TB',        99.99, 20, 1999.80),
  ('PRD-008', 'Station d''accueil USB-C',     129.99, 6,  779.94),
  ('PRD-009', 'Imprimante HP LaserJet',       199.99, 4,  799.96),
  ('PRD-010', 'Routeur WiFi 6 ASUS',         149.99, 9, 1349.91)
ON CONFLICT DO NOTHING;

-- ====================================================
-- Indexes pour de meilleures performances
-- ====================================================
CREATE INDEX IF NOT EXISTS idx_ventes_num_produit ON ventes(num_produit);
CREATE INDEX IF NOT EXISTS idx_ventes_montant ON ventes(montant);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
