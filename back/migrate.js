/**
 * migrate.js — Système de migration de base de données
 *
 * Usage:
 *   node migrate.js          → applique toutes les nouvelles migrations
 *   node migrate.js status   → affiche l'état de chaque migration
 *   node migrate.js reset    → supprime toutes les tables (DANGER)
 */

require('dotenv').config();
const { Pool } = require('pg');
const fs   = require('fs');
const path = require('path');

const pool = new Pool({
  host:     process.env.DB_HOST,
  port:     parseInt(process.env.DB_PORT || '5432'),
  user:     process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

const MIGRATIONS_DIR = path.join(__dirname, 'migrations');
const TRACKING_TABLE = '_migrations';

// ─────────────────────────────────────────────────────────
// 1. Créer la table de suivi si elle n'existe pas
// ─────────────────────────────────────────────────────────
async function ensureTrackingTable(client) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS ${TRACKING_TABLE} (
      id         SERIAL PRIMARY KEY,
      filename   VARCHAR(255) UNIQUE NOT NULL,
      applied_at TIMESTAMP DEFAULT NOW()
    )
  `);
}

// ─────────────────────────────────────────────────────────
// 2. Récupérer les migrations déjà appliquées
// ─────────────────────────────────────────────────────────
async function getApplied(client) {
  const res = await client.query(`SELECT filename FROM ${TRACKING_TABLE} ORDER BY id`);
  return new Set(res.rows.map((r) => r.filename));
}

// ─────────────────────────────────────────────────────────
// 3. Lire les fichiers de migration dans l'ordre
// ─────────────────────────────────────────────────────────
function getMigrationFiles() {
  if (!fs.existsSync(MIGRATIONS_DIR)) {
    console.error(`❌ Dossier migrations/ introuvable : ${MIGRATIONS_DIR}`);
    process.exit(1);
  }
  return fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith('.sql'))
    .sort(); // tri lexicographique → 001, 002, 003...
}

// ─────────────────────────────────────────────────────────
// COMMANDE : migrate (par défaut)
// ─────────────────────────────────────────────────────────
async function runMigrations() {
  const client = await pool.connect();
  try {
    await ensureTrackingTable(client);

    const applied = await getApplied(client);
    const files   = getMigrationFiles();
    const pending = files.filter((f) => !applied.has(f));

    if (pending.length === 0) {
      console.log('\n✅ Aucune nouvelle migration à appliquer.\n');
      return;
    }

    console.log(`\n🚀 ${pending.length} migration(s) à appliquer...\n`);

    for (const file of pending) {
      const filePath = path.join(MIGRATIONS_DIR, file);
      const sql      = fs.readFileSync(filePath, 'utf8');

      process.stdout.write(`  ⏳ ${file} ...`);

      await client.query('BEGIN');
      try {
        await client.query(sql);
        await client.query(
          `INSERT INTO ${TRACKING_TABLE} (filename) VALUES ($1)`,
          [file]
        );
        await client.query('COMMIT');
        console.log(' ✅ OK');
      } catch (err) {
        await client.query('ROLLBACK');
        console.log(` ❌ ERREUR\n`);
        console.error(`     → ${err.message}\n`);
        console.error('Migration annulée. Corrigez le fichier et réessayez.\n');
        process.exit(1);
      }
    }

    console.log(`\n✅ ${pending.length} migration(s) appliquée(s) avec succès !\n`);
  } finally {
    client.release();
  }
}

// ─────────────────────────────────────────────────────────
// COMMANDE : status
// ─────────────────────────────────────────────────────────
async function showStatus() {
  const client = await pool.connect();
  try {
    await ensureTrackingTable(client);

    const applied = await getApplied(client);
    const files   = getMigrationFiles();

    console.log('\n📋 État des migrations :\n');
    console.log(`  ${'Fichier'.padEnd(40)} ${'Statut'}`);
    console.log(`  ${'─'.repeat(40)} ${'─'.repeat(10)}`);

    for (const file of files) {
      const status = applied.has(file) ? '✅ Appliquée' : '⏳ En attente';
      console.log(`  ${file.padEnd(40)} ${status}`);
    }

    // Migrations orphelines (dans la BDD mais fichier supprimé)
    const orphans = [...applied].filter((f) => !files.includes(f));
    if (orphans.length > 0) {
      console.log('\n  ⚠️  Migrations orphelines (fichier supprimé) :');
      orphans.forEach((f) => console.log(`     - ${f}`));
    }

    console.log(`\n  Total : ${files.length} fichier(s), ${applied.size} appliquée(s), ${files.length - applied.size} en attente\n`);
  } finally {
    client.release();
  }
}

// ─────────────────────────────────────────────────────────
// COMMANDE : reset (DANGER)
// ─────────────────────────────────────────────────────────
async function resetDatabase() {
  console.log('\n⚠️  ATTENTION : Cette opération supprime toutes les tables !\n');
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('DROP TABLE IF EXISTS ventes CASCADE');
    await client.query('DROP TABLE IF EXISTS users CASCADE');
    await client.query(`DROP TABLE IF EXISTS ${TRACKING_TABLE} CASCADE`);
    await client.query('COMMIT');
    console.log('🗑️  Base de données réinitialisée. Relancez : node migrate.js\n');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Erreur lors du reset :', err.message);
  } finally {
    client.release();
  }
}

// ─────────────────────────────────────────────────────────
// Point d'entrée
// ─────────────────────────────────────────────────────────
async function main() {
  const command = process.argv[2] || 'migrate';

  try {
    if (command === 'migrate') {
      await runMigrations();
    } else if (command === 'status') {
      await showStatus();
    } else if (command === 'reset') {
      await resetDatabase();
    } else {
      console.log(`\nCommandes disponibles :\n`);
      console.log('  node migrate.js          → Applique les nouvelles migrations');
      console.log('  node migrate.js status   → Affiche l\'état des migrations');
      console.log('  node migrate.js reset    → Réinitialise la base (DANGER)\n');
    }
  } catch (err) {
    console.error('\n❌ Erreur fatale :', err.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

main();
