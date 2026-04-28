const pool = require('../db');

// GET /api/ventes — Lister toutes les ventes
const getAllVentes = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, num_produit, design, prix, quantite, montant FROM ventes ORDER BY id DESC'
    );
    res.status(200).json({ success: true, data: result.rows });
  } catch (err) {
    console.error('❌ Erreur getAllVentes:', err.message);
    res.status(500).json({ success: false, message: 'Erreur lors de la récupération des ventes' });
  }
};

// GET /api/ventes/bilan — Statistiques globales
const getBilan = async (req, res) => {
  try {
    const statsResult = await pool.query(`
      SELECT
        COALESCE(MIN(montant), 0) AS min_montant,
        COALESCE(MAX(montant), 0) AS max_montant,
        COALESCE(SUM(montant), 0) AS total_montant,
        COALESCE(SUM(quantite), 0) AS total_quantite
      FROM ventes
    `);

    const minMaxResult = await pool.query(`
      SELECT id, num_produit, design, prix, quantite, montant
      FROM ventes
      WHERE montant = (SELECT MIN(montant) FROM ventes)
      LIMIT 1
    `);

    const maxResult = await pool.query(`
      SELECT id, num_produit, design, prix, quantite, montant
      FROM ventes
      WHERE montant = (SELECT MAX(montant) FROM ventes)
      LIMIT 1
    `);

    const allSalesResult = await pool.query(
      'SELECT id, num_produit, design, prix, quantite, montant FROM ventes ORDER BY montant DESC LIMIT 10'
    );

    const stats = statsResult.rows[0];

    res.status(200).json({
      success: true,
      data: {
        minProduct: minMaxResult.rows[0] || null,
        maxProduct: maxResult.rows[0] || null,
        totalAmount: parseFloat(stats.total_montant),
        totalQuantity: parseInt(stats.total_quantite),
        allSales: allSalesResult.rows,
      },
    });
  } catch (err) {
    console.error('❌ Erreur getBilan:', err.message);
    res.status(500).json({ success: false, message: 'Erreur lors du calcul du bilan' });
  }
};

// POST /api/ventes — Créer une vente
const createVente = async (req, res) => {
  const { num_produit, design, prix, quantite } = req.body;

  if (!num_produit || !design || !prix || !quantite) {
    return res.status(400).json({ success: false, message: 'Tous les champs sont requis' });
  }

  const prixNum = parseFloat(prix);
  const quantiteNum = parseInt(quantite);

  if (isNaN(prixNum) || prixNum <= 0) {
    return res.status(400).json({ success: false, message: 'Le prix doit être un nombre positif' });
  }

  if (isNaN(quantiteNum) || quantiteNum <= 0) {
    return res.status(400).json({ success: false, message: 'La quantité doit être un entier positif' });
  }

  const montant = prixNum * quantiteNum;

  try {
    const result = await pool.query(
      'INSERT INTO ventes (num_produit, design, prix, quantite, montant) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [num_produit.trim(), design.trim(), prixNum, quantiteNum, montant]
    );
    res.status(201).json({ success: true, message: 'Vente créée avec succès', data: result.rows[0] });
  } catch (err) {
    console.error('❌ Erreur createVente:', err.message);
    res.status(500).json({ success: false, message: 'Erreur lors de la création de la vente' });
  }
};

// PUT /api/ventes/:id — Modifier une vente
const updateVente = async (req, res) => {
  const { id } = req.params;
  const { num_produit, design, prix, quantite } = req.body;

  if (!num_produit || !design || !prix || !quantite) {
    return res.status(400).json({ success: false, message: 'Tous les champs sont requis' });
  }

  const prixNum = parseFloat(prix);
  const quantiteNum = parseInt(quantite);

  if (isNaN(prixNum) || prixNum <= 0) {
    return res.status(400).json({ success: false, message: 'Le prix doit être un nombre positif' });
  }

  if (isNaN(quantiteNum) || quantiteNum <= 0) {
    return res.status(400).json({ success: false, message: 'La quantité doit être un entier positif' });
  }

  const montant = prixNum * quantiteNum;

  try {
    const result = await pool.query(
      'UPDATE ventes SET num_produit = $1, design = $2, prix = $3, quantite = $4, montant = $5 WHERE id = $6 RETURNING *',
      [num_produit.trim(), design.trim(), prixNum, quantiteNum, montant, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Vente non trouvée' });
    }

    res.status(200).json({ success: true, message: 'Vente modifiée avec succès', data: result.rows[0] });
  } catch (err) {
    console.error('❌ Erreur updateVente:', err.message);
    res.status(500).json({ success: false, message: 'Erreur lors de la modification de la vente' });
  }
};

// DELETE /api/ventes/:id — Supprimer une vente
const deleteVente = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query('DELETE FROM ventes WHERE id = $1 RETURNING id', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Vente non trouvée' });
    }

    res.status(200).json({ success: true, message: 'Vente supprimée avec succès' });
  } catch (err) {
    console.error('❌ Erreur deleteVente:', err.message);
    res.status(500).json({ success: false, message: 'Erreur lors de la suppression de la vente' });
  }
};

module.exports = { getAllVentes, getBilan, createVente, updateVente, deleteVente };
