const pool = require('../config/db');

async function migrate() {
    try {
        console.log('Adding content_url column to course table...');
        await pool.query(`
            ALTER TABLE course 
            ADD COLUMN IF NOT EXISTS content_url TEXT DEFAULT '';
        `);
        console.log('Migration successful!');
        process.exit(0);
    } catch (err) {
        console.error('Migration failed:', err);
        process.exit(1);
    }
}

migrate();
