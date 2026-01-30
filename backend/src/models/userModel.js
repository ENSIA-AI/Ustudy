const pool = require('../config/db');
const User = {
    async findAll() {
        const { rows } = await pool.query('SELECT * FROM users');
        return rows;
    },

    async create(name, email) {
        const query = 'INSERT INTO users (name, email) VALUES ($1, $2) RETURNING *';
        const { rows } = await pool.query(query, [name, email]);
        return rows[0];
    }
};

module.exports = User;