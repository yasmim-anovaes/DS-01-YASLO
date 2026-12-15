const User = require('../models/User');
const db = require('../config/database');

class UserController {
    static async getAll(req, res) {
        try {
            const users = await User.findAll();
            return res.json(users);
        } catch (error) {
            return res.status(500).json({ error: 'Erro ao buscar usuários.' });
        }
    }

    static async getProfile(req, res) {
        try {
            const user = await User.findById(req.user.id);
            if (!user) return res.status(404).json({ error: 'Usuário não encontrado.' });
            return res.json(user);
        } catch (error) {
            return res.status(500).json({ error: 'Erro ao buscar perfil.' });
        }
    }

    static async updateProfile(req, res) {
        try {
            const userId = req.user ? req.user.id : req.userId;
            const { name, email } = req.body;

            if (!userId) {
                return res.status(401).json({ error: 'Usuário não autenticado.' });
            }

            if (!name || !name.trim() || !email || !email.trim()) {
                return res.status(400).json({ error: 'Preencha o nome e o e-mail.' });
            }

            const nomeLimpo = name.trim();
            const emailLimpo = email.trim().toLowerCase();

            // db.query retorna o array de linhas direto
            const existing = await db.query(
                'SELECT id FROM users WHERE email = ? AND id != ?',
                [emailLimpo, userId]
            );

            if (existing && existing.length > 0) {
                return res.status(400).json({ error: 'Este e-mail já está em uso por outra conta.' });
            }

            await db.query(
                'UPDATE users SET name = ?, email = ? WHERE id = ?',
                [nomeLimpo, emailLimpo, userId]
            );

            return res.status(200).json({
                message: 'Perfil atualizado com sucesso!',
                user: {
                    id: userId,
                    name: nomeLimpo,
                    email: emailLimpo
                }
            });
        } catch (error) {
            console.error('ERRO AO ATUALIZAR PERFIL:', error);
            return res.status(500).json({ error: 'Erro interno ao atualizar o perfil.' });
        }
    }

    static async delete(req, res) {
        try {
            const { id } = req.params;

            if (parseInt(id, 10) === req.user.id) {
                return res.status(400).json({ error: 'Não é possível excluir sua própria conta enquanto estiver logado.' });
            }

            const user = await User.findById(id);
            if (!user) {
                return res.status(404).json({ error: 'Usuário não encontrado.' });
            }

            await User.delete(id);
            return res.json({ message: 'Usuário removido com sucesso.' });
        } catch (error) {
            return res.status(500).json({ error: 'Erro ao excluir usuário.' });
        }
    }
}

module.exports = UserController;