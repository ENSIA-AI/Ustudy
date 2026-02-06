const { createClient } = require('@supabase/supabase-js');
const tf = require('@tensorflow/tfjs-node');
const nsfw = require('nsfwjs');

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_KEY;
const SUPABASE_BUCKET = process.env.SUPABASE_BUCKET || 'uploads';

if (!SUPABASE_URL || !SUPABASE_KEY) {
    console.warn('Supabase credentials missing in .env');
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

let nsfwModel = null;

async function loadNSFWModel() {
    if (!nsfwModel) {
        nsfwModel = await nsfw.load();
    }
    return nsfwModel;
}

async function moderateImage(buffer) {
    try {
        const model = await loadNSFWModel();
        const image = await tf.node.decodeImage(buffer, 3);
        const predictions = await model.classify(image);
        image.dispose();

        const scores = {};
        predictions.forEach(pred => {
            scores[pred.className] = pred.probability;
        });

        const isNSFW = scores.Porn > 0.6 || scores.Hentai > 0.6 || scores.Sexy > 0.8;

        return {
            isNSFW,
            scores,
            verdict: isNSFW ? 'REJECTED' : 'APPROVED'
        };
    } catch (error) {
        console.warn('Image moderation failed:', error.message);
        return { isNSFW: false, scores: {}, verdict: 'APPROVED' };
    }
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

