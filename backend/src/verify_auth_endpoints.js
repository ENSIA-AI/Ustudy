const http = require('http');

// Helper to parse JSON body
function parseBody(res) {
    return new Promise((resolve, reject) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
            try {
                resolve(JSON.parse(data));
            } catch (e) {
                console.log("Raw Response:", data);
                resolve({ error: "Invalid JSON", raw: data });
            }
        });
    });
}

function post(path, body) {
    return new Promise((resolve, reject) => {
        const bodyStr = JSON.stringify(body);
        const req = http.request({
            hostname: 'localhost',
            port: 3000,
            path: path,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(bodyStr)
            }
        }, resolve);
        req.on('error', reject);
        req.write(bodyStr);
        req.end();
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

function postWithAuth(path, body, token) {
    return new Promise((resolve, reject) => {
        const bodyStr = JSON.stringify(body);
        const req = http.request({
            hostname: 'localhost',
            port: 3000,
            path: path,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
                'Content-Length': Buffer.byteLength(bodyStr)
            }
        }, resolve);
        req.on('error', reject);
        req.write(bodyStr);
        req.end();
    });
}

async function test() {
    try {
        const timestamp = Date.now();
        const ownerCreds = { name: `Owner${timestamp}`, email: `owner${timestamp}@test.com`, password: 'password123' };
        const memberCreds = { name: `Member${timestamp}`, email: `member${timestamp}@test.com`, password: 'password123' };

        // 1. Register Users
        console.log("Registering users...");
        await parseBody(await post('/api/auth/register', ownerCreds));
        await parseBody(await post('/api/auth/register', memberCreds));

        // 2. Login Owner & Member
        console.log("Logging in...");
        const ownerLogin = await parseBody(await post('/api/auth/login', { email: ownerCreds.email, password: ownerCreds.password }));
        const memberLogin = await parseBody(await post('/api/auth/login', { email: memberCreds.email, password: memberCreds.password }));

        const ownerToken = ownerLogin.accessToken || ownerLogin.token;
        const memberToken = memberLogin.accessToken || memberLogin.token;

        if (!ownerToken || !memberToken) {
            console.error("Owner Login:", ownerLogin);
            console.error("Member Login:", memberLogin);
            throw new Error("Login failed");
        }

        // 3. Create Group (Owner)
        console.log("Creating group...");
        const groupData = {
            title: `Group ${timestamp}`,
            description: "Test Group",
            tags: ["React", "Node"]
        };
        const createRes = await parseBody(await postWithAuth('/api/groups', groupData, ownerToken));
        const groupId = createRes.id;
        console.log(`Group created: ${groupId}`);

        // 4. Test /api/groups/owned (Owner)
        console.log("\nTesting /api/groups/owned (Owner)...");
        const ownedRes = await parseBody(await get('/api/groups/owned', ownerToken));
        validateGroups(ownedRes, 'OWNED');

        // 5. Member Joins Group
        console.log("Member joining group...");
        await parseBody(await postWithAuth(`/api/groups/${groupId}/join`, {}, memberToken));

        // 6b. Owner Accepts Request
        console.log("Owner accepting request...");
        const memberId = memberLogin.user.id;
        await parseBody(await postWithAuth(`/api/groups/${groupId}/requests/${memberId}/accept`, {}, ownerToken));

        // 6. Test /api/groups/joined (Member)
        console.log("\nTesting /api/groups/joined (Member)...");
        const joinedRes = await parseBody(await get('/api/groups/joined', memberToken));
        validateGroups(joinedRes, 'JOINED');

    } catch (e) {
        console.error("Test failed:", e);
    }
}

function validateGroups(groups, label) {
    if (!Array.isArray(groups)) {
        console.error(`[${label}] ERROR: Response is not an array:`, groups);
        return;
    }

    console.log(`[${label}] Received ${groups.length} groups.`);
    let errors = 0;

    groups.forEach((g, i) => {
        let msg = `[${label}] Group ${g.id}:`;
        let hasError = false;

        if (!Array.isArray(g.tags)) {
            msg += `\n  - ERROR: tags is ${typeof g.tags} (${JSON.stringify(g.tags)})`;
            hasError = true;
        }
        if (!Array.isArray(g.members)) {
            msg += `\n  - ERROR: members is ${typeof g.members} (${JSON.stringify(g.members)})`;
            hasError = true;
        }
        if (label === 'OWNED' && g.joinRequests && !Array.isArray(g.joinRequests)) {
            msg += `\n  - ERROR: joinRequests is ${typeof g.joinRequests} (${JSON.stringify(g.joinRequests)})`;
            hasError = true;
        }

        if (hasError) {
            console.error(msg);
            errors++;
        }
    });

    if (errors === 0) console.log(`[${label}] SUCCESS: All fields valid.`);
    else console.log(`[${label}] FAILED: ${errors} groups with errors.`);
}

test();
