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

async function testInsert() {
    try {
        const commResult = await pool.query('SELECT community_id FROM community LIMIT 1');
        if (commResult.rows.length === 0) {
            console.log('No communities found');
            return;
        }
        const communityId = commResult.rows[0].community_id;
        console.log('Using communityId:', communityId);

        const res = await pool.query(
            'INSERT INTO community_rules (community_id, text_content) VALUES ($1, $2) RETURNING *',
            [communityId, 'Test Rule 1']
        );
        console.log('Inserted rule:', res.rows[0]);

        const rules = await pool.query('SELECT * FROM community_rules WHERE community_id = $1', [communityId]);
        console.log('Rules for community:', rules.rows);

        // Clean up
        await pool.query('DELETE FROM community_rules WHERE community_rule_id = $1', [res.rows[0].community_rule_id]);
        console.log('Cleaned up');

        await pool.end();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

testInsert();
