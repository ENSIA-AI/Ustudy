const http = require('http');

function test() {
    console.log("Fetching /api/groups...");

    const req = http.get('http://localhost:3000/api/groups', (res) => {
        console.log(`Status: ${res.statusCode}`);

        let data = '';
        res.on('data', (chunk) => { data += chunk; });
        res.on('end', () => {
            try {
                if (res.statusCode !== 200) {
                    console.log("Error body:", data);
                    return;
                }

                const groups = JSON.parse(data);
                console.log(`Received ${groups.length} groups.`);

                let errors = 0;
                groups.forEach((g, i) => {
                    let hasError = false;
                    let msg = `Group [${i}] ID: ${g.id} Title: "${g.title}"`;

                    // Check Tags
                    if (!Array.isArray(g.tags)) {
                        msg += `\n  [ERROR] tags is type ${typeof g.tags}: ${JSON.stringify(g.tags)}`;
                        hasError = true;
                    }

                    // Check Members
                    if (!Array.isArray(g.members)) {
                        msg += `\n  [ERROR] members is type ${typeof g.members}: ${JSON.stringify(g.members)}`;
                        hasError = true;
                    }

                    if (hasError) {
                        console.error(msg);
                        errors++;
                    }
                });

                if (errors === 0) {
                    console.log("SUCCESS: All groups have valid array structure for tags and members.");
                } else {
                    console.log(`FAILURE: Found ${errors} groups with malformed data.`);
                }
            } catch (e) {
                console.error("Parse error:", e);
            }
        });
    });

    req.on('error', (e) => {
        console.error("Request failed:", e);
    });
}

test();
