/**
 * Script de création de l'utilisateur administrateur
 * Usage: node scripts/create-admin.js
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('../db');

async function createAdmin() {
  const email    = process.env.ADMIN_EMAIL    || 'admin@ventes.com';
  const password = process.env.ADMIN_PASSWORD || 'admin123';

  console.log(`\n🔐 Création de l'administrateur...`);
  console.log(`   Email    : ${email}`);
  console.log(`   Password : ${password}\n`);

  try {
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const result = await pool.query(
      `INSERT INTO users (email, password)
       VALUES ($1, $2)
       ON CONFLICT (email) DO UPDATE SET password = EXCLUDED.password
       RETURNING id, email`,
      [email, hashedPassword]
    );

    console.log('✅ Administrateur créé/mis à jour avec succès :');
    console.log(`   ID    : ${result.rows[0].id}`);
    console.log(`   Email : ${result.rows[0].email}`);
    console.log('\n🔑 Vous pouvez maintenant vous connecter avec ces identifiants.\n');
  } catch (err) {
    console.error('❌ Erreur:', err.message);
  } finally {
    await pool.end();
    process.exit(0);
  }
}

createAdmin();
