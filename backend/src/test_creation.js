const http = require('http');

function request(path, method, body, token) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: '/api' + path,
            method: method,
            headers: {
                'Content-Type': 'application/json',
            }
        };
        if (token) options.headers['Authorization'] = 'Bearer ' + token;

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => {
                try {
                    resolve({ status: res.statusCode, body: JSON.parse(data) });
                } catch (e) {
                    resolve({ status: res.statusCode, body: data });
                }
            });
        });

        req.on('error', reject);
        if (body) req.write(JSON.stringify(body));
        req.end();
    });
}

async function run() {
    try {
        const email = 'agent' + Date.now() + '@test.com';
        console.log("Registering:", email);

        // 1. Register
        const regRes = await request('/auth/register', 'POST', {
            name: 'Agent Tester',
            email: email,
            password: 'password123'
        });

        // If 409 (exists), try login
        let token;
        let user;

        if (regRes.status === 201 || regRes.status === 200) {
            token = regRes.body.token;
            user = regRes.body;
            console.log("Registered/Logged in. Token length:", token.length);
        } else {
            console.log("Registration failed:", regRes.body);
            return;
        }

        // 2. Create Group
        console.log("Creating Group...");
        const groupData = {
            title: 'API Test Group ' + Date.now(),
            description: 'Created by verification script',
            size: 10,
            location: 'Script Land',
            tags: ['Test', 'API'],
            schedule: { days: ['Monday'], time: '7 PM' }
        };

        const groupRes = await request('/groups', 'POST', groupData, token);
        console.log("Group Create Status:", groupRes.status);
        console.log("Group Create Body:", JSON.stringify(groupRes.body, null, 2));

        if (groupRes.status === 201) {
            console.log("SUCCESS: Group created.");
        } else {
            console.error("FAILURE: Could not create group.");
        }

    } catch (err) {
        console.error("Script Error:", err);
    }
}

run();
