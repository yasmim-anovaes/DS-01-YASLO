module.exports = (req, res, next) => {
    try {
        // Alinhado para ler req.user vindo do authMiddleware
        if (!req.user) {
            return res.status(401).json({ error: 'Usuário não autenticado.' });
        }

        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Acesso negado: permissão exclusiva para administradores.' });
        }

        next();
    } catch (error) {
        return res.status(500).json({ error: 'Erro interno na verificação de permissões.' });
    }
};