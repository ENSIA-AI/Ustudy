const pool = require('./src/config/db');

async function addRules() {
    try {
        await pool.query(`
      ALTER TABLE community 
      ADD COLUMN IF NOT EXISTS community_rules TEXT[];
    `);
        console.log("Column 'community_rules' added successfully.");
    } catch (err) {
        console.error(err);
    } finally {
        pool.end();
    }
}

addRules();
