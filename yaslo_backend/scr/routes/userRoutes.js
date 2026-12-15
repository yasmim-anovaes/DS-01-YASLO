const express = require('express');
const router = express.Router();
const UserController = require('../controllers/UserController');
const AuthController = require('../controllers/AuthController');
const authMiddleware = require('../middlewares/authMiddleware');
const adminMiddleware = require('../middlewares/adminMiddleware');

// Rotas de perfil para qualquer usuário logado
router.get('/profile', authMiddleware, UserController.getProfile);
router.put('/profile', authMiddleware, UserController.updateProfile);

// Rotas exclusivas do Administrador
router.get('/', authMiddleware, adminMiddleware, UserController.getAll);
router.delete('/:id', authMiddleware, adminMiddleware, UserController.delete);
router.post('/register-admin', authMiddleware, adminMiddleware, AuthController.register);

// Rotas de recuperação de senha (públicas)
router.post('/forgot-password', AuthController.forgotPassword);
router.post('/reset-password', AuthController.resetPassword);

// Rota de alteração de senha (com usuário logado via JWT)
router.put('/change-password', authMiddleware, AuthController.changePassword);

module.exports = router;