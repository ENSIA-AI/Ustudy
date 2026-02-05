const jwt = require('jsonwebtoken');
const http = require('http');
const pool = require('./config/db');
require('dotenv').config();

// Helper to make requests
function request(method, path, body, token) {
    return new Promise((resolve, reject) => {
        const bodyStr = JSON.stringify(body || {});
        const req = http.request({
            hostname: 'localhost',
            port: 3000,
            path: path,
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
                'Content-Length': Buffer.byteLength(bodyStr)
            }
        }, (res) => {
            let data = '';
            res.on('data', c => data += c);
            res.on('end', () => {
                try { resolve(JSON.parse(data)); }
                catch (e) { resolve(data); }
            });
        });
        req.on('error', reject);
        if (body) req.write(bodyStr);
        req.end();
    });
}

function getToken(userId) {
    const secret = '416961c7b2e1c6fba4f2f48fe7c1583ef6a01638d0ad5587a70f056fab6b7bb8';
    return jwt.sign({ id: userId, tokenType: 'access' }, secret, { expiresIn: '1d', issuer: 'ustudy' });
}

// Mimic authController.register logic
async function createUser(name, email) {
    // 1. Insert academic to get ID (as per authController.js)
    const academicRes = await pool.query("INSERT INTO academic DEFAULT VALUES RETURNING id");
    const userId = academicRes.rows[0].id;

    // 2. Insert user
    await pool.query(
        `INSERT INTO users (id, name, fullname, email, password, "USER_TYPE", avatar) 
         VALUES ($1, $2, $3, $4, $5, 'student', '/default.png')`,
        [userId, name, `Full ${name}`, email, 'hashedpw']
    );
    return userId;
}

async function run() {
    try {
        console.log("Starting Request Visibility Test (Strict Auth)...");

        const timestamp = Date.now();
        const ownerEmail = `owner_${timestamp}@test.com`;
        const joinerEmail = `joiner_${timestamp}@test.com`;

        // 1. Create Users
        console.log("Creating Users...");
        const ownerId = await createUser('Owner', ownerEmail);
        const ownerToken = getToken(ownerId);

        const joinerId = await createUser('Joiner', joinerEmail);
        const joinerToken = getToken(joinerId);

        console.log(`Users created. Owner: ${ownerId}, Joiner: ${joinerId}`);

        // 2. Owner Creates Group
        console.log("Creating Group...");
        const groupPayload = {
            title: `Request Test Group ${timestamp}`,
            description: "Testing requests",
            size: 5,
            location: "Remote",
            deployed: true,
            tags: ["test"]
        };

        const createRes = await request('POST', '/api/groups', groupPayload, ownerToken);
        if (!createRes.id) throw new Error(`Group creation failed: ${JSON.stringify(createRes)}`);
        const groupId = createRes.id;
        console.log(`Group created: ${groupId}`);

        // 3. Joiner Requests Group
        console.log("Joiner Sending Request...");
        const joinRes = await request('POST', `/api/groups/${groupId}/join`, {}, joinerToken);
        console.log("Join Request Response:", joinRes);

        // 4. Verify Request in DB
        const dbCheck = await pool.query("SELECT * FROM group_requests WHERE group_id = $1", [groupId]);
        console.log(`DB Check: Found ${dbCheck.rows.length} requests for group.`);
        if (dbCheck.rows.length === 0) console.error("CRITICAL: Request NOT in DB!");

        // 5. Owner Fetches Owned Groups
        console.log("Fetching Owned Groups...");
        const ownedGroups = await request('GET', '/api/groups/owned', null, ownerToken);

        if (!Array.isArray(ownedGroups)) {
            console.error("Owner fetch failed:", ownedGroups);
            process.exit(1);
        }

        const targetGroup = ownedGroups.find(g => g.id === groupId);
        if (!targetGroup) console.error("Target group not found in owned list!");
        else {
            console.log("Target Group Fetch Result:");
            console.log(`- Title: ${targetGroup.title}`);
            const requests = targetGroup.joinRequests;
            console.log(`- JoinRequests Value:`, JSON.stringify(requests));

            if (Array.isArray(requests) && requests.length > 0) {
                console.log("SUCCESS: Request is visible!");
            } else {
                console.error("FAIL: Request array is empty or invalid!");
            }
        }

        pool.end();
    } catch (e) {
        console.error("Test Error Stack:", e.stack);
        console.error("Test Error Message:", e.message);
        pool.end();
    }
}

run();
