const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '../.env' });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const bucketName = process.env.SUPABASE_BUCKET || 'uploads';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testContents() {
    console.log("Checking bucket:", bucketName);
    const { data, error } = await supabase.storage.from(bucketName).list();
    if (error) {
        console.error("Error listing files:", error);
    } else {
        console.log("Files in bucket:", data.map(f => f.name));
        const defaults = ['default_pfp.png', 'default_community.png', 'default_post.png'];
        defaults.forEach(def => {
            if (data.find(f => f.name === def)) {
                console.log(`[OK] ${def} exists.`);
            } else {
                console.log(`[MISSING] ${def} is NOT in the bucket.`);
            }
        });
    }
}

testContents();
