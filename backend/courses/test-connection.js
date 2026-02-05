const pool = require('./db');

async function testConnection() {
    console.log('--- Database Verification ---');
    try {
        // Check connection
        const nowRes = await pool.query('SELECT NOW()');
        console.log('Connection: OK');
        console.log('DB Time:', nowRes.rows[0].now);

        // List relevant tables
        const tablesRes = await pool.query("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name IN ('course', 'courses', 'enrollments')");
        const tables = tablesRes.rows.map(r => r.table_name);
        console.log('Tables found:', tables.join(', '));

        if (tables.includes('courses')) {
            console.log('✅ "courses" table exists.');
        } else if (tables.includes('course')) {
            console.warn('⚠️ Found "course" table instead of "courses". Checking columns...');
            const colsRes = await pool.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'course'");
            console.log('Columns in "course":', colsRes.rows.map(r => r.column_name).join(', '));
        } else {
            console.error('❌ Neither "courses" nor "course" table found!');
        }

    } catch (err) {
        console.error('ERROR:', err.message);
    } finally {
        await pool.end();
    }
}

testConnection();
