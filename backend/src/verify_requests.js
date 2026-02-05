const http = require('http');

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
            res.on('data', (c) => data += c);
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
    try {
        const ts = Date.now();
        // 1. Register Owner
        const ownerRes = await request('/auth/register', 'POST', {
            name: 'Owner', email: `owner${ts}@test.com`, password: 'password123'
        });
        const ownerToken = ownerRes.body.token;

        // 2. Register Joiner
        const joinerRes = await request('/auth/register', 'POST', {
            name: 'Joiner', email: `joiner${ts}@test.com`, password: 'password123'
        });
        const joinerToken = joinerRes.body.token;
        const joinerId = joinerRes.body.id;

        // 3. Create Group (Deployed = True / Public)
        console.log("Creating Public Group...");
        const groupData = {
            title: `Request Logic Test ${ts}`,
            description: 'Testing request requirement',
            size: 5, location: 'Remote', deployed: true,
            tags: ['Test'], schedule: { days: ['Mon'], time: '7 PM' }
        };
        const createRes = await request('/groups', 'POST', groupData, ownerToken);
        const groupId = createRes.body.id;
        console.log("Group Created:", groupId);

        // 4. Verify Discover Visibility
        const discoverRes = await request('/groups?limit=100', 'GET', null, joinerToken);
        const found = discoverRes.body.find(g => g.id === groupId);
        if (found) console.log("SUCCESS: Deployed group visible in Discover.");
        else console.error("FAILURE: Deployed group NOT visible.");

        // 5. Verify Request Requirement (Joiner tries to join)
        console.log("Joiner attempting to join...");
        const joinRes = await request(`/groups/${groupId}/join`, 'POST', {}, joinerToken);
        console.log("Join Response:", joinRes.body);

        if (joinRes.body.status === 'pending') {
            console.log("SUCCESS: Join resulted in Pending Request.");
        } else {
            console.error("FAILURE: Direct join occurred or status wrong:", joinRes.body);
            return;
        }

        // 6. Owner Accepts Request
        console.log("Owner accepting request...");
        const acceptRes = await request(`/groups/${groupId}/requests/${joinerId}/accept`, 'POST', {}, ownerToken);
        console.log("Accept Response:", acceptRes.body);

        // 7. Verify Membership
        const joinedRes = await request('/groups/joined', 'GET', null, joinerToken);
        const isMember = joinedRes.body.find(g => g.id === groupId);
        if (isMember) console.log("SUCCESS: Joiner is now a member.");
        else console.error("FAILURE: Joiner is NOT a member after accept.");

    } catch (err) { console.error("Script Error:", err); }
}

run();
