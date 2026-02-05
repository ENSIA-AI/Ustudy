const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const pool = new Pool({
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
});

async function seedRules() {
    try {
        const seedsPath = path.join(__dirname, '../frontend/seeds/forums/communities.json');
        const seeds = JSON.parse(fs.readFileSync(seedsPath, 'utf8'));

        console.log(`Found ${seeds.length} communities in seeds.`);

        for (const seed of seeds) {
            // Find the community in DB by name since IDs might differ (UUID vs sequential in seeds)
            const res = await pool.query('SELECT community_id FROM community WHERE community_name = $1', [seed.name]);

            if (res.rows.length > 0) {
                const communityId = res.rows[0].community_id;
                console.log(`Adding rules for ${seed.name} (${communityId})...`);

                // Clear existing rules for this community to avoid duplicates
                await pool.query('DELETE FROM community_rules WHERE community_id = $1', [communityId]);

                for (const ruleText of seed.communityRules) {
                    await pool.query(
                        'INSERT INTO community_rules (community_id, text_content) VALUES ($1, $2)',
                        [communityId, ruleText]
                    );
                }
                console.log(`  Added ${seed.communityRules.length} rules.`);
            } else {
                console.log(`Community ${seed.name} not found in database.`);
            }
        }

        console.log('Seeding completed successfully.');
        await pool.end();
    } catch (err) {
        console.error('Seeding failed:', err);
        process.exit(1);
    }
}

seedRules();
