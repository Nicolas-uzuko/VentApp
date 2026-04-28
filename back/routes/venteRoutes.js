const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/verifyToken');
const {
  getAllVentes,
  getBilan,
  createVente,
  updateVente,
  deleteVente,
} = require('../controllers/venteController');

// Toutes les routes sont protégées par JWT
router.get('/bilan', verifyToken, getBilan);
router.get('/', verifyToken, getAllVentes);
router.post('/', verifyToken, createVente);
router.put('/:id', verifyToken, updateVente);
router.delete('/:id', verifyToken, deleteVente);

module.exports = router;
