const mysql = require('mysql2/promise'); 

const pool = mysql.createPool({
    host: 'localhost',
    port: 3306,
    user: 'root',
    password: '', 
    database: 'yaslo_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

module.exports = {
    query: async (sql, params) => {
        const [result] = await pool.execute(sql, params);
        return result; // Retorna a resposta direta do MySQL
    }
};