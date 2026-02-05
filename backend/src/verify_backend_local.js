const jwt = require('jsonwebtoken');
const http = require('http');
const pool = require('./config/db');
require('dotenv').config();

// Mock response parser
function parseBody(res) {
    return new Promise((resolve) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => resolve(data));
    });
}

function get(path, token) {
    return new Promise((resolve, reject) => {
        const req = http.request({
            hostname: 'localhost',
            port: 3000,
            path: path,
            method: 'GET',
            headers: { 'Authorization': `Bearer ${token}` }
        }, resolve);
        req.on('error', reject);
        req.end();
    });
}

async function run() {
    try {
        console.log("Connecting to DB...");
        // Get a user
        const userRes = await pool.query('SELECT * FROM users LIMIT 1');
        if (userRes.rows.length === 0) {
            console.error("No users found in DB");
            process.exit(1);
        }
        const user = userRes.rows[0];
        console.log(`Found user: ${user.email} (${user.id})`);

        // Generate Token
        const secret = '416961c7b2e1c6fba4f2f48fe7c1583ef6a01638d0ad5587a70f056fab6b7bb8';
        const token = jwt.sign({ id: user.id }, secret, { expiresIn: '1d' });
        console.log("Generated Token.");

        // Call getOwned
        console.log("\nCalling /api/groups/owned...");
        const res = await get('/api/groups/owned', token);
        const bodyStr = await parseBody(res);
        console.log("Raw Response Body:", bodyStr);

        let body;
        try { body = JSON.parse(bodyStr); } catch (e) { console.error("Invalid JSON"); }

        if (Array.isArray(body) && body.length > 0) {
            const g = body[0];
            console.log("Sample Group Tags Type:", typeof g.tags);
            console.log("Sample Group Tags Value:", g.tags);
            if (typeof g.tags === 'string') {
                console.error("[FAIL] Tags are STRING!");
            } else {
                console.log("[SUCCESS] Tags are correct type.");
            }
        } else {
            console.log("No groups found or error:", body);
        }

        pool.end();
    } catch (e) {
        console.error(e);
        pool.end();
    }
}

run();
