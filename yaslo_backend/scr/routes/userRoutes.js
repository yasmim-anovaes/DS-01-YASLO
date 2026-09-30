const User = require('../models/User');
// const jwt = require('jsonwebtoken'); // Se estiver usando JWT
// const bcrypt = require('bcrypt'); // Se estiver usando bcrypt

class AuthController {
  static async register(req, res) {
    try {
      const { name, email, password, role, adminCode } = req.body;

      // ... sua lógica de validação/salvamento do usuário ...
      
      // MUDANÇA IMPORTANTE: Retornar status HTTP 201 (Created)
      return res.status(201).json({
        message: 'Usuário cadastrado com sucesso!'
      });
    } catch (error) {
      return res.status(400).json({
        error: error.message || 'Erro ao cadastrar usuário'
      });
    }
  }

  static async login(req, res) {
    try {
      const { email, password } = req.body;

      // ... sua lógica para autenticar o usuário ...
      const user = await User.findByEmail(email); // exemplo

      if (!user) {
        return res.status(401).json({ error: 'E-mail ou senha inválidos' });
      }

      // MUDANÇA IMPORTANTE: Retornar o token E os dados do usuário (user)
      return res.status(200).json({
        token: 'seu_token_aqui', // insira o token gerado
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    } catch (error) {
      return res.status(500).json({ error: 'Erro ao realizar login' });
    }
  }
}

module.exports = AuthController;