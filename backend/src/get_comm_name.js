const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const pool = require('./config/db');

async function getCommunityName() {
    try {
        const result = await pool.query('SELECT c.community_name FROM community c JOIN post p ON c.community_id = p.community_id WHERE p.post_id = $1', ['3eb1dbe5-f7f6-49c4-8620-1b60f450d247']);
        console.log("Community Name:", result.rows[0]?.community_name);
    } catch (err) {
        console.error(err);
    } finally {
        process.exit();
    }
}

getCommunityName();
