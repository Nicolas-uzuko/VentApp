const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../db');

const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email et mot de passe requis' });
  }

  try {
    // Chercher l'utilisateur dans la base de données
    const result = await pool.query(
      'SELECT id, email, password, role FROM users WHERE email = $1',
      [email.toLowerCase().trim()]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Email ou mot de passe incorrect' });
    }

    const user = result.rows[0];

    // Vérifier le mot de passe avec bcrypt
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: 'Email ou mot de passe incorrect' });
    }

    // Générer le token JWT (expire dans 24 heures)
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(200).json({
      success: true,
      message: 'Connexion réussie',
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error('❌ Erreur lors du login:', err.message);
    res.status(500).json({ success: false, message: 'Erreur interne du serveur' });
  }
};

const register = async (req, res) => {
  const { email, password, role = 'user' } = req.body;
  
  if (req.user.role !== 'super_admin') {
    return res.status(403).json({ success: false, message: 'Accès refusé. Seul le super admin peut ajouter des utilisateurs.' });
  }

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email et mot de passe requis' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO users (email, password, role) VALUES ($1, $2, $3) RETURNING id, email, role',
      [email.toLowerCase().trim(), hashedPassword, role]
    );

    res.status(201).json({
      success: true,
      message: 'Utilisateur créé avec succès',
      user: result.rows[0]
    });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(400).json({ success: false, message: 'Cet email est déjà utilisé' });
    }
    console.error('❌ Erreur lors de l\'inscription:', err.message);
    res.status(500).json({ success: false, message: 'Erreur interne du serveur' });
  }
};

const updateProfile = async (req, res) => {
  const { email, password } = req.body;
  const userId = req.user.id;

  try {
    let query = 'UPDATE users SET email = $1';
    let params = [email.toLowerCase().trim()];

    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      query += ', password = $2 WHERE id = $3';
      params.push(hashedPassword, userId);
    } else {
      query += ' WHERE id = $2';
      params.push(userId);
    }

    await pool.query(query, params);

    res.status(200).json({ success: true, message: 'Profil mis à jour avec succès' });
  } catch (err) {
    console.error('❌ Erreur lors de la mise à jour du profil:', err.message);
    res.status(500).json({ success: false, message: 'Erreur interne du serveur' });
  }
};

module.exports = { login, register, updateProfile };
