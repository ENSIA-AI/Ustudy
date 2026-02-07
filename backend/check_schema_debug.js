const fs = require('fs');
const pool = require('./src/config/db');

const checkSchema = async () => {
    try {
        console.log('Checking schema...');
        const res = await pool.query(`
            SELECT column_name, data_type, is_nullable 
            FROM information_schema.columns 
            WHERE table_name = 'course'
        `);

        const userRes = await pool.query(`
            SELECT column_name, data_type, is_nullable 
            FROM information_schema.columns 
            WHERE table_name = 'users'
        `);

        const output = {
            course: res.rows,
            users: userRes.rows
        };

        fs.writeFileSync('schema_output.json', JSON.stringify(output, null, 2));
        console.log('Schema written to schema_output.json');

    } catch (err) {
        console.error('Error checking schema:', err);
    } finally {
        process.exit();
    }
};

checkSchema();
