const pool = require('./db');

async function testConnection() {
    console.log('Testing DB connection...')
    try {
        const nowRes = await pool.query('SELECT NOW()');
        console.log('Success! DB Time:', nowRes.rows[0].now);

        const tablesRes = await pool.query("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'");
        console.log('Available tables:', tablesRes.rows.map(r => r.table_name).join(', '));
    } catch (err) {
        console.error('Connection failed:', err.message);
    } finally {
        await pool.end();
    }
}

testConnection();

