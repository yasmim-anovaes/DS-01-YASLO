const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

class AuthController {
  static async register(req, res) {
    try {
      const { name, email, password, role, adminCode } = req.body;

      if (!name || !email || !password) {
        return res.status(400).json({ error: 'Preencha todos os campos obrigatórios (nome, e-mail e senha).' });
      }

      const targetRole = (role === 'adm' || role === 'admin') ? 'admin' : 'user';

      if (targetRole === 'admin') {
        const expectedCode = process.env.ADMIN_CODE || 'YASLO2026';
        if (adminCode !== expectedCode) {
          return res.status(403).json({ error: 'Código de verificação de administrador incorreto.' });
        }
      }

      const existingUser = await User.findByEmail(email);
      if (existingUser) {
        return res.status(400).json({ error: 'Este e-mail já está cadastrado.' });
      }

      const passwordHash = await bcrypt.hash(password, 10);

      const newUser = await User.create({
        name,
        email,
        passwordHash,
        role: targetRole,
      });

      return res.status(201).json({
        message: 'Usuário cadastrado com sucesso!',
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role
        }
      });

    } catch (error) {
      console.error('ERRO DETALHADO NO CADASTRO:', error);
      return res.status(500).json({ 
        error: 'Erro interno no servidor ao cadastrar.', 
        details: error.message 
      });
    }
  }

  static async login(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: 'Informe o e-mail e a senha.' });
      }

      const user = await User.findByEmail(email);
      if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado.' });
      }

      const storedPassword = user.password_hash || user.password;
      if (!storedPassword) {
        return res.status(500).json({ error: 'Coluna de senha não encontrada no registro do banco.' });
      }

      const validPassword = await bcrypt.compare(password, storedPassword);
      if (!validPassword) {
        return res.status(401).json({ error: 'Senha incorreta.' });
      }

      const token = jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET || 'chave_secreta_yaslo_2026',
        { expiresIn: '1d' }
      );

      return res.status(200).json({
        message: 'Login realizado com sucesso!',
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });

    } catch (error) {
      console.error('ERRO DETALHADO NO LOGIN:', error);
      return res.status(500).json({ 
        error: 'Erro interno no servidor ao realizar login.', 
        details: error.message 
      });
    }
  }
}

module.exports = AuthController;