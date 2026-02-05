const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '../.env' });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const bucketName = process.env.SUPABASE_BUCKET || 'images';

const supabase = createClient(supabaseUrl, supabaseKey);

async function test() {
    console.log("Bucket Name:", bucketName);
    const { data, error } = await supabase.storage.listBuckets();
    if (error) {
        console.error("Error listing buckets:", error);
    } else {
        console.log("Buckets:", data.map(b => b.name));
    }

    const testUrl = supabase.storage.from(bucketName).getPublicUrl('test.png').data.publicUrl;
    console.log("Test Public URL for 'test.png':", testUrl);
}

test();
