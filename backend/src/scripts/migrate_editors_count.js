const pool = require('../config/db');

async function migrate() {
    const client = await pool.connect();
    console.log('Starting migration to recalculate community editor counts (unique posters)...');

    try {
        await client.query('BEGIN');

        // Get all communities
        const communities = await client.query('SELECT community_id, community_name FROM community');

        for (const comm of communities.rows) {
            console.log(`Processing community: ${comm.community_name}...`);

            const countResult = await client.query(
                `SELECT COUNT(DISTINCT author_id) as editor_count 
         FROM post 
         WHERE community_id = $1`,
                [comm.community_id]
            );

            const editorCount = countResult.rows[0].editor_count;

            await client.query(
                `UPDATE community SET community_members = $1 WHERE community_id = $2`,
                [editorCount, comm.community_id]
            );

            console.log(`  Updated ${comm.community_name}: ${editorCount} editors`);
        }

        await client.query('COMMIT');
        console.log('Migration completed successfully.');
    } catch (err) {
        await client.query('ROLLBACK');
        console.error('Migration failed:', err);
    } finally {
        client.release();
        pool.end();
    }
}

migrate();
