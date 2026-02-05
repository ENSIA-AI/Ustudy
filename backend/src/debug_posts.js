const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const pool = require('./config/db');

async function checkPosts() {
    try {
        console.log("Checking posts with DB_HOST:", process.env.DB_HOST);
        const result = await pool.query('SELECT post_id, title, post_image, created_at FROM post ORDER BY created_at DESC LIMIT 5');
        console.log("Database Rows:", JSON.stringify(result.rows, null, 2));

        const Post = require('./models/postModel');
        if (result.rows.length > 0) {
            const community_id = result.rows[0].community_id; // Wait, I need community_id
            const commResult = await pool.query('SELECT community_id FROM post LIMIT 1');
            const cid = commResult.rows[0].community_id;
            const posts = await Post.getByCommunity(cid, 5);
            console.log("Model.getByCommunity Object (first post):", JSON.stringify(posts[0], null, 2));
        } else {
            console.log("No posts found in database.");
        }
    } catch (err) {
        console.error("DEBUG ERROR:", err);
    } finally {
        process.exit();
    }
}

checkPosts();
