const db = require('../config/database');

class User {
    static async findByEmail(email) {
        const query = 'SELECT * FROM users WHERE email = ?';
        const rows = await db.query(query, [email]);
        return (rows && rows.length > 0) ? rows[0] : null;
    }

    static async findById(id) {
        const query = 'SELECT id, name, email, role, created_at FROM users WHERE id = ?';
        const rows = await db.query(query, [id]);
        return (rows && rows.length > 0) ? rows[0] : null;
    }

    static async findAll() {
        const query = 'SELECT id, name, email, role, created_at FROM users';
        const rows = await db.query(query);
        return rows || [];
    }

    static async create({ name, email, passwordHash, role }) {
        const query = `
            INSERT INTO users (name, email, password_hash, role)
            VALUES (?, ?, ?, ?)
        `;
        const values = [name, email, passwordHash, role];
        const result = await db.query(query, values);

        return {
            id: result.insertId,
            name,
            email,
            role
        };
    }

    static async delete(id) {
        const query = 'DELETE FROM users WHERE id = ?';
        const result = await db.query(query, [id]);
        return result.affectedRows > 0;
    }
}

module.exports = User;