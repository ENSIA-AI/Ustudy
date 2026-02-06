const moderationService = {
    init: async () => {
        // Init disabled to simplify dependencies
        console.log('Moderation service initialized (mock mode).');
    },

    cleanText: (text) => {
        return text;
    },

    isProfane: (text) => {
        return false;
    },

    checkImage: async (imageBuffer) => {
        // Image moderation disabled to simplify dependencies
        return { isSafe: true };
    }
};

module.exports = moderationService;
