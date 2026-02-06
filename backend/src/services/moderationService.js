const Filter = require('bad-words');
const tf = require('@tensorflow/tfjs-node');
const nsfw = require('nsfwjs');

let model;
const filter = new Filter();

const moderationService = {
    init: async () => {
        try {
            if (!model) {
                console.log('Loading NSFWJS model...');
                model = await nsfw.load();
                console.log('NSFWJS model loaded successfully.');
            }
        } catch (err) {
            console.error('Failed to load NSFWJS model:', err);
        }
    },

    cleanText: (text) => {
        if (!text) return text;
        return filter.clean(text);
    },

    isProfane: (text) => {
        if (!text) return false;
        return filter.isProfane(text);
    },

    checkImage: async (imageBuffer) => {
        if (!model) {
            console.warn('NSFW model not loaded, skipping image check.');
            return { isSafe: true };
        }

        try {
            const image = await tf.node.decodeImage(imageBuffer, 3);
            const predictions = await model.classify(image);
            image.dispose(); // Cleanup tensor

            // Check for Porn or Hentai with high confidence (> 80%)
            const unsafe = predictions.some(p =>
                (p.className === 'Porn' || p.className === 'Hentai') && p.probability > 0.80
            );

            if (unsafe) {
                return { isSafe: false, reason: 'Image rejected due to explicit content.' };
            }

            return { isSafe: true };
        } catch (err) {
            console.error('Error during image moderation:', err);
            // In case of error (e.g. bad format), we might choose to allow or fail. 
            // Safe default: allow but log, or fail if strict.
            // Let's allow but log for now to avoid blocking valid images on technical errors.
            return { isSafe: true };
        }
    }
};

module.exports = moderationService;
