const fetch = require('node-fetch');

async function test() {
    try {
        const res = await fetch('http://localhost:3000/api/groups');
        const data = await res.json();
        console.log("Status:", res.status);
        if (res.status === 200 && data.length > 0) {
            const group = data[0];
            console.log("Tags Type:", typeof group.tags);
            console.log("Tags Value:", group.tags);
            console.log("Is Array?", Array.isArray(group.tags));
        } else {
            console.log("No groups or error:", data);
        }
    } catch (e) {
        console.error(e);
    }
}

test();
