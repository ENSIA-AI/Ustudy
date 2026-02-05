const pool = require('./config/db');
require('dotenv').config();

async function run() {
    try {
        const res = await pool.query(`
      SELECT column_name, is_nullable, column_default, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'users'
    `);
        console.log("Users Table Schema:");
        res.rows.forEach(r => console.log(`${r.column_name} (${r.data_type}) - Default: ${r.column_default} - Nullable: ${r.is_nullable}`));
        pool.end();
    } catch (e) { console.error(e); pool.end(); }
}
run();
