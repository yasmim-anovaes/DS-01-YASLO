require('dotenv').config();
const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// Registro de prefixos de rotas
app.use('/auth', authRoutes);
app.use('/users', userRoutes);

// ==========================================
// CONFIGURAÇÃO DO ENVIO DE E-MAIL (NODEMAILER)
// ==========================================
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS 
    }
});

// Rota específica para enviar o e-mail fixo para a YasLo
app.post('/api/enviar-email', async (req, res) => {
    const { assunto, mensagem, usuario } = req.body;

    const emailYasLo = 'yaslo.financas@gmail.com';

    const mailOptions = {
        from: `"Painel YasLo" <${process.env.EMAIL_USER}>`,
        to: emailYasLo,
        subject: assunto || 'Notificação do Painel YasLo',
        text: `Mensagem enviada do site YasLo:\n\nRemetente: ${usuario || 'Visitante'}\n\nDetalhes:\n${mensagem}`
    };

    try {
        await transporter.sendMail(mailOptions);
        return res.status(200).json({ sucesso: true, mensagem: 'E-mail enviado com sucesso para a YasLo!' });
    } catch (error) {
        console.error('Erro ao enviar e-mail:', error);
        return res.status(500).json({ sucesso: false, erro: 'Falha ao enviar o e-mail.' });
    }
});
// ==========================================

app.get('/', (req, res) => {
    return res.json({ message: 'API YASLO rodando com sucesso!' });
});

app.use((req, res) => {
    res.status(404).json({ error: 'Rota não encontrada no servidor.' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor YasLo rodando na porta ${PORT}`);
});