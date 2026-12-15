const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const crypto = require('crypto');
const db = require('../config/database');
const nodemailer = require('nodemailer');

class AuthController {
    static async register(req, res) {
        try {
            const { name, email, password, role } = req.body;

            if (!name || !email || !password) {
                return res.status(400).json({ error: 'Preencha todos os campos obrigatórios (nome, e-mail e senha).' });
            }

            let targetRole = 'user';
            if (role === 'admin' || role === 'adm') {
                targetRole = 'admin';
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
            console.error('ERRO NO CADASTRO:', error);
            return res.status(500).json({ error: 'Erro interno no servidor ao cadastrar.' });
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
                return res.status(500).json({ error: 'Senha não configurada para este registro.' });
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
            console.error('ERRO NO LOGIN:', error);
            return res.status(500).json({ error: 'Erro interno no servidor ao realizar login.' });
        }
    }

    static async forgotPassword(req, res) {
        const { email } = req.body;

        try {
            const users = await db.query('SELECT * FROM users WHERE email = ?', [email]);
            if (!users || users.length === 0) {
                return res.status(404).json({ error: 'E-mail não encontrado.' });
            }

            const user = users[0];
            const resetToken = crypto.randomBytes(32).toString('hex');
            const tokenExpires = new Date(Date.now() + 3600000); // 1 hora

            await db.query(
                'UPDATE users SET reset_token = ?, reset_token_expires = ? WHERE id = ?',
                [resetToken, tokenExpires, user.id]
            );

            const transporter = nodemailer.createTransport({
                service: 'gmail',
                auth: {
                    user: process.env.EMAIL_USER,
                    pass: process.env.EMAIL_PASS
                }
            });

            const resetLink = `http://localhost:3000/reset-password.html?token=${resetToken}`;

            await transporter.sendMail({
                to: user.email,
                subject: 'Recuperação de Senha - YasLo',
                html: `<p>Você solicitou a recuperação de senha.</p>
                       <p>Clique no link abaixo para criar uma nova senha:</p>
                       <a href="${resetLink}">${resetLink}</a>
                       <p>Este link expira em 1 hora.</p>`
            });

            return res.status(200).json({ message: 'E-mail de recuperação enviado com sucesso!' });
        } catch (error) {
            console.error(error);
            return res.status(500).json({ error: 'Erro interno ao processar a recuperação de senha.' });
        }
    }

    static async resetPassword(req, res) {
        const { token, newPassword } = req.body;

        try {
            const users = await db.query(
                'SELECT * FROM users WHERE reset_token = ? AND reset_token_expires > NOW()',
                [token]
            );

            if (!users || users.length === 0) {
                return res.status(400).json({ error: 'Token inválido ou expirado.' });
            }

            const user = users[0];
            const salt = await bcrypt.genSalt(10);
            const passwordHash = await bcrypt.hash(newPassword, salt);

            await db.query(
                'UPDATE users SET password_hash = ?, reset_token = NULL, reset_token_expires = NULL WHERE id = ?',
                [passwordHash, user.id]
            );

            return res.status(200).json({ message: 'Senha alterada com sucesso!' });
        } catch (error) {
            console.error(error);
            return res.status(500).json({ error: 'Erro ao redefinir a senha.' });
        }
    }

    static async changePassword(req, res) {
        try {
            const userId = req.user ? req.user.id : req.userId;
            const { currentPassword, newPassword } = req.body;

            if (!userId) {
                return res.status(401).json({ error: 'Usuário não autenticado.' });
            }

            if (!currentPassword || !newPassword) {
                return res.status(400).json({ error: 'Preencha a senha atual e a nova senha.' });
            }

            // db.query retorna o array de linhas direto
            const rows = await db.query('SELECT * FROM users WHERE id = ?', [userId]);

            if (!rows || rows.length === 0) {
                return res.status(404).json({ error: 'Usuário não encontrado.' });
            }

            const user = rows[0];
            const storedPassword = user.password_hash || user.password;

            if (!storedPassword) {
                return res.status(500).json({ error: 'Senha não configurada para este usuário.' });
            }

            const isMatch = await bcrypt.compare(currentPassword, storedPassword);
            if (!isMatch) {
                return res.status(400).json({ error: 'A senha atual está incorreta.' });
            }

            const salt = await bcrypt.genSalt(10);
            const passwordHash = await bcrypt.hash(newPassword, salt);
await db.query('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, userId]);

            return res.status(200).json({ message: 'Senha alterada com sucesso!' });
        } catch (error) {
            console.error('ERRO AO ALTERAR SENHA:', error);
            return res.status(500).json({
                error: 'Erro interno ao alterar a senha.',
                detalhe: error.message
            });
        }
}}

module.exports = AuthController;