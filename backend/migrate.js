const { Pool } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

async function run() {
    try {
        console.log('Connecting...');
        await pool.query('SELECT NOW()');
        console.log('Adding content_url...');
        await pool.query("ALTER TABLE course ADD COLUMN IF NOT EXISTS content_url TEXT DEFAULT '';");
        console.log('Migration Success!');
        process.exit(0);
    } catch (err) {
        console.error('Migration Failed:', err);
        process.exit(1);
    }
}

run();
