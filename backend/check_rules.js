const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
});

async function check() {
    try {
        const res = await pool.query('SELECT * FROM community_rules LIMIT 10');
        console.log('Community Rules:', JSON.stringify(res.rows, null, 2));

        const comms = await pool.query('SELECT community_id, community_name FROM community LIMIT 5');
        console.log('Communities:', JSON.stringify(comms.rows, null, 2));

        await pool.end();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

check();
