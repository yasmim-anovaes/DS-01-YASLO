const User = require('../models/User');

class UserController {
  static async getAll(req, res) {
    try {
      const users = await User.findAll();
      return res.json(users);
    } catch (error) {
      return res.status(500).json({ error: 'Erro ao buscar usuários' });
    }
  }

  static async getProfile(req, res) {
    try {
      const user = await User.findById(req.user.id);
      if (!user) return res.status(404).json({ error: 'Usuário não encontrado' });
      const { password_hash, ...userData } = user;
      return res.json(userData);
    } catch (error) {
      return res.status(500).json({ error: 'Erro ao buscar perfil' });
    }
  }
}

module.exports = UserController;