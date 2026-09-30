const db = require('../config/database');

class User {
  // Buscar usuário por e-mail (retorna a linha ou null)
  static async findByEmail(email) {
    const query = 'SELECT * FROM users WHERE email = ?';
    const rows = await db.query(query, [email]);
    return (rows && rows.length > 0) ? rows[0] : null;
  }

  // Criar novo usuário e retornar dados básicos
  static async create({ name, email, passwordHash, role }) {
    const query = `
      INSERT INTO users (name, email, password_hash, role)
      VALUES (?, ?, ?, ?)
    `;
    const values = [name, email, passwordHash, role];

    // O result aqui é o ResultSetHeader contendo insertId
    const result = await db.query(query, values);

    return {
      id: result.insertId,
      name,
      email,
      role
    };
  }
}

module.exports = User;