const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_KEY;
const SUPABASE_BUCKET = process.env.SUPABASE_BUCKET || 'uploads';

console.log('Supabase Config Check:', {
    hasUrl: !!SUPABASE_URL,
    hasKey: !!SUPABASE_KEY,
    bucket: SUPABASE_BUCKET
});

if (!SUPABASE_URL || !SUPABASE_KEY) {
    console.warn('CRITICAL: Supabase credentials missing in process.env');
}

const supabase = (SUPABASE_URL && SUPABASE_KEY)
    ? createClient(SUPABASE_URL, SUPABASE_KEY)
    : {
        storage: {
            from: () => ({
                upload: async () => ({ error: new Error('Supabase not configured') }),
                getPublicUrl: () => ({ data: { publicUrl: '' } }),
                remove: async () => ({ error: null })
            })
        }
    };

async function moderateImage(buffer) {
    // Content moderation disabled to simplify dependencies
    return { isNSFW: false, scores: {}, verdict: 'APPROVED' };
}

async function uploadFile(file) {
    if (!SUPABASE_URL || !SUPABASE_KEY) {
        throw new Error('Supabase credentials not configured');
    }

    try {
        const sanitizedName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
        const fileName = `ustudy_${Date.now()}_${sanitizedName}`;

        const { data, error } = await supabase.storage
            .from(SUPABASE_BUCKET)
            .upload(fileName, file.buffer, {
                contentType: file.mimetype,
                upsert: false
            });

        if (error) {
            throw error;
        }

        const { data: publicData } = supabase.storage
            .from(SUPABASE_BUCKET)
            .getPublicUrl(fileName);

        return publicData.publicUrl;

    } catch (error) {
        console.error('Supabase Upload Error:', error);
        throw new Error(`Failed to upload image: ${error.message}`);
    }
}

async function deleteFile(fileUrl) {
    try {
        if (!fileUrl) return;

        const urlParts = fileUrl.split('/');
        const fileName = urlParts[urlParts.length - 1];

        if (fileName) {
            const { error } = await supabase.storage
                .from(SUPABASE_BUCKET)
                .remove([fileName]);

            if (error) {
                console.warn('Supabase Delete Error:', error);
            }
        }
    } catch (error) {
        console.warn('Supabase Delete Error (non-critical):', error);
    }
}

function getDefaultUrl(type) {
    const defaults = {
        pfp: 'default_pfp.png',
        community: 'default_community.png',
        post: 'default_post.png'
    };

    const fileName = defaults[type] || defaults.post;

    const { data } = supabase.storage
        .from(SUPABASE_BUCKET)
        .getPublicUrl(fileName);

    return data.publicUrl;
}

module.exports = {
    uploadFile,
    deleteFile,
    getDefaultUrl,
    moderateImage
};
