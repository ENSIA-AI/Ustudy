const pool = require('./config/db');

async function fix() {
    try {
        console.log("Creating group_requests table...");
        await pool.query(`
      CREATE TABLE IF NOT EXISTS group_requests (
        group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT NOW(),
        PRIMARY KEY (group_id, user_id)
      )
    `);
        console.log("Table created successfully!");
    } catch (err) {
        console.error("Error creating table:", err);
    } finally {
        process.exit();
    }
}

fix();
