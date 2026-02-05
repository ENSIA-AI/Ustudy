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

// Hardcoded secret/issuer to match backend expectations from previous debug steps
function getToken(userId) {
    const secret = '416961c7b2e1c6fba4f2f48fe7c1583ef6a01638d0ad5587a70f056fab6b7bb8';
    return jwt.sign({ id: userId, tokenType: 'access' }, secret, { expiresIn: '1d', issuer: 'ustudy' });
}

// Strict User Creation matching authController
async function createUser(name, email) {
    // 1. Insert academic to get ID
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
        console.log("=== Starting Request Lifecycle Test ===");

        const timestamp = Date.now();
        const ownerEmail = `owner_${timestamp}@test.com`;
        const joinerEmail = `joiner_${timestamp}@test.com`;

        // 1. Create Users
        console.log("[1] Creating Users...");
        const ownerId = await createUser('Owner', ownerEmail);
        const ownerToken = getToken(ownerId);
        const joinerId = await createUser('Joiner', joinerEmail);
        const joinerToken = getToken(joinerId);
        console.log(`    Owner: ${ownerId}`);
        console.log(`    Joiner: ${joinerId}`);

        // 2. Owner Creates Group
        console.log("[2] Creating Group...");
        const groupPayload = {
            title: `ReqTest ${timestamp}`,
            description: "Testing requests",
            size: 5,
            deployed: true,
            tags: ["test"]
        };
        const createRes = await request('POST', '/api/groups', groupPayload, ownerToken);
        if (!createRes.id) throw new Error(`Group creation failed: ${JSON.stringify(createRes)}`);
        const groupId = createRes.id;
        console.log(`    Group Created: ${groupId}`);

        // 3. Joiner Requests Group
        console.log("[3] Sending Join Request...");
        const joinRes = await request('POST', `/api/groups/${groupId}/join`, {}, joinerToken);
        console.log(`    Response: ${JSON.stringify(joinRes)}`);

        // 4. Verify Persistence in DB
        console.log("[4] Checking DB Persistence...");
        const dbCheck = await pool.query("SELECT * FROM group_requests WHERE group_id = $1", [groupId]);
        if (dbCheck.rows.length === 0) throw new Error("Request NOT found in DB!");
        console.log("    SUCCESS: Request found in 'group_requests' table.");

        // 4.5 Verify Requester Persistence (New API)
        console.log("[4.5] API: Fetching Requested Groups (Persistence Test)...");
        const requestedGroups = await request('GET', '/api/groups/requested', null, joinerToken);
        const persistedRequest = requestedGroups.find(g => g.id === groupId);

        if (persistedRequest) {
            console.log("    SUCCESS: Group found in /requested endpoint.");
        } else {
            console.error("    FAIL: Group NOT found in /requested endpoint!");
            console.log("    Response:", JSON.stringify(requestedGroups));
        }

        // 5. Check Visibility via API (Owner View)
        console.log("[5] API: Fetching Owned Groups...");
        const ownedGroups = await request('GET', '/api/groups/owned', null, ownerToken);
        const targetGroup = ownedGroups.find(g => g.id === groupId);

        if (!targetGroup) throw new Error("Target group not found in owned list");

        const requests = targetGroup.joinRequests;
        console.log(`    joinRequests Type: ${typeof requests}`);
        console.log(`    joinRequests Value: ${JSON.stringify(requests)}`);

        if (!Array.isArray(requests) || requests.length === 0) {
            console.error("    FAIL: Request NOT visible in API response!");
        } else {
            console.log("    SUCCESS: Request visible in API response.");

            // 6. Test ACCEPT Logic
            console.log("[6] Owner Accepting Request...");
            const reqUser = requests[0];
            const acceptRes = await request('POST', `/api/groups/${groupId}/requests/${reqUser.id}/accept`, {}, ownerToken);
            console.log(`    Accept Response: ${JSON.stringify(acceptRes)}`);

            // 7. Verify Member Added
            console.log("[7] Verifying Membership...");
            const updatedGroup = await request('GET', `/api/groups/${groupId}`, null, ownerToken);
            const isMember = updatedGroup.members.some(m => m.id === joinerId);
            if (isMember) console.log("    SUCCESS: User is now a member!");
            else console.error("    FAIL: User NOT added to members list!");

            // 8. Verify Request Removed
            console.log("[8] Verifying Request Removal...");
            const dbCheckAfter = await pool.query("SELECT * FROM group_requests WHERE group_id = $1 AND user_id = $2", [groupId, joinerId]);
            if (dbCheckAfter.rows.length === 0) console.log("    SUCCESS: Request removed from DB.");
            else console.error("    FAIL: Request still exists in DB!");
        }

        pool.end();
    } catch (e) {
        console.error("Test Failed!");
        console.error(e.stack);
        pool.end();
        process.exit(1);
    }
}

run();
