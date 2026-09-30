require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();

app.use(cors());
app.use(express.json());


app.use('/auth', authRoutes);
app.use('/users', userRoutes);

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