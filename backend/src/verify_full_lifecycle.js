const http = require('http');
const fs = require('fs');

function request(path, method, body, token) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: '/api' + path,
            method: method,
            headers: { 'Content-Type': 'application/json' }
        };
        if (token) options.headers['Authorization'] = 'Bearer ' + token;

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', c => data += c);
            res.on('end', () => {
                try { resolve({ status: res.statusCode, body: JSON.parse(data) }); }
                catch (e) { resolve({ status: res.statusCode, body: data }); }
            });
        });
        req.on('error', reject);
        if (body) req.write(JSON.stringify(body));
        req.end();
    });
}

async function run() {
    const fs = require('fs');
    fs.writeFileSync('src/verification_results.txt', "VERIFICATION REPORT\n");
    const log = (msg) => {
        console.log(msg);
        fs.appendFileSync('src/verification_results.txt', msg + "\n");
    };

    try {
        const ts = Date.now() + Math.floor(Math.random() * 10000);
        log("=== Simulation Start ===");

        // 1. Register Owner
        const ownerRes = await request('/auth/register', 'POST', {
            name: 'Owner', fullname: 'Owner User', email: `owner_v5_${ts}@test.com`, password: 'password123'
        });
        if (ownerRes.status !== 201 && ownerRes.status !== 200) {
            log("FAILURE: Owner Register failed: " + JSON.stringify(ownerRes.body));
            return;
        }
        const ownerToken = ownerRes.body.accessToken;
        log("Owner Registered.");

        // 2. Register User A
        const userARes = await request('/auth/register', 'POST', {
            name: 'User A', fullname: 'User A', email: `usera_v5_${ts}@test.com`, password: 'password123'
        });
        const userAToken = userARes.body.accessToken;
        const userAId = userARes.body.user.id; // Fix: Access user.id

        // 3. Register User B
        const userBRes = await request('/auth/register', 'POST', {
            name: 'User B', fullname: 'User B', email: `userb_v5_${ts}@test.com`, password: 'password123'
        });
        const userBToken = userBRes.body.accessToken;
        const userBId = userBRes.body.user.id; // Fix: Access user.id

        // 4. Create Group
        log("Creating Group...");
        const createRes = await request('/groups', 'POST', {
            title: `Full Lifecycle Group V5 ${ts}`, description: 'Testing all member actions',
            size: 5, location: 'Remote', deployed: true, tags: ['Sim'], schedule: {}
        }, ownerToken);

        if (createRes.status !== 201) {
            log("FAILURE: Create Group failed: " + JSON.stringify(createRes.body));
            return;
        }
        const groupId = createRes.body.id;
        log("Group Created: " + groupId);

        // 5. User A Request -> Accept -> Join -> Leave
        log("\n--- Testing User A Flow (Request/Leave) ---");
        await request(`/groups/${groupId}/join`, 'POST', {}, userAToken);
        log("User A Requested Join.");

        await request(`/groups/${groupId}/requests/${userAId}/accept`, 'POST', {}, ownerToken);
        log("Owner Accepted User A.");

        const getGroupRes = await request(`/groups/${groupId}`, 'GET', null, ownerToken);
        if (!getGroupRes.body.members) {
            log("FAILURE: Members missing in GET response: " + JSON.stringify(getGroupRes.body));
            return;
        }
        let members = getGroupRes.body.members;
        log("DEBUG: Members Type: " + typeof members + ", Value: " + JSON.stringify(members));

        if (Array.isArray(members) && members.find(m => m.id === userAId)) log("SUCCESS: User A is member.");
        else log("FAILURE: User A not in members list.");

        await request(`/groups/${groupId}/leave`, 'POST', {}, userAToken);
        log("User A Left Group.");

        members = (await request(`/groups/${groupId}`, 'GET', null, ownerToken)).body.members;
        if (!members.find(m => m.id === userAId)) log("SUCCESS: User A removed from members list.");
        else log("FAILURE: User A still in members list.");

        // 6. User B Owner Add -> Owner Remove
        log("\n--- Testing User B Flow (Manual Add/Remove) ---");
        const addRes = await request(`/groups/${groupId}/members`, 'POST', { userId: userBId }, ownerToken);
        log(`Owner Added User B Manually: ${addRes.body.message || addRes.status}`);

        members = (await request(`/groups/${groupId}`, 'GET', null, ownerToken)).body.members;
        if (members.find(m => m.id === userBId)) log("SUCCESS: User B is member.");
        else log("FAILURE: User B not in members list.");

        await request(`/groups/${groupId}/members/${userBId}`, 'DELETE', {}, ownerToken);
        log("Owner Removed User B.");

        members = (await request(`/groups/${groupId}`, 'GET', null, ownerToken)).body.members;
        if (!members.find(m => m.id === userBId)) log("SUCCESS: User B removed from members list.");
        else log("FAILURE: User B still in members list.");

        log("\n=== Simulation Complete ===");

    } catch (err) {
        console.error("Script Error:", err);
        log("\nERROR: " + err.message);
    }
}

run();
