-- Migration 002 : Création de la table ventes

CREATE TABLE IF NOT EXISTS ventes (
  id          SERIAL PRIMARY KEY,
  num_produit VARCHAR(50)    NOT NULL,
  design      VARCHAR(100)   NOT NULL,
  prix        NUMERIC(10, 2) NOT NULL,
  quantite    INTEGER        NOT NULL,
  montant     NUMERIC(10, 2) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_ventes_num_produit ON ventes(num_produit);
CREATE INDEX IF NOT EXISTS idx_ventes_montant     ON ventes(montant);
