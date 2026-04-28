const express = require('express');
const router = express.Router();
const { login, register, updateProfile } = require('../controllers/authController');
const verifyToken = require('../middleware/verifyToken');

router.post('/login', login);
router.post('/register', verifyToken, register);
router.put('/profile', verifyToken, updateProfile);

module.exports = router;
