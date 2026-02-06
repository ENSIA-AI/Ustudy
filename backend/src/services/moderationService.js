const Filter = require('bad-words');

const filter = new Filter();

const moderationService = {
    cleanText(text) {
        if (!text) return text;
        return filter.clean(text);
    },

    containsProfanity(text) {
        if (!text) return false;
        return filter.isProfane(text);
    },

    addWords(words) {
        filter.addWords(...words);
    },

    removeWords(words) {
        filter.removeWords(...words);
    }
};

module.exports = moderationService;
