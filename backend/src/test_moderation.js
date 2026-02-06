const moderationService = require('./services/moderationService');
const supabaseService = require('./services/supabaseService');
const fs = require('fs');
const path = require('path');

async function testModeration() {
    console.log('=== Testing Content Moderation ===\n');

    console.log('1. Testing Text Moderation:');
    const testTexts = [
        'This is a clean post about studying',
        'Check out this damn cool feature',
        'What the hell is going on'
    ];

    testTexts.forEach(text => {
        const cleaned = moderationService.cleanText(text);
        const hasProfanity = moderationService.containsProfanity(text);
        console.log(`  Original: "${text}"`);
        console.log(`  Cleaned: "${cleaned}"`);
        console.log(`  Contains profanity: ${hasProfanity}\n`);
    });

    console.log('2. Image Moderation:');
    console.log('  Image moderation is available via supabaseService.moderateImage()');
    console.log('  It will analyze images and reject NSFW content');
    console.log('  Thresholds: Porn >0.6, Hentai >0.6, Sexy >0.8');

    console.log('\n=== Moderation Test Complete ===');
    process.exit(0);
}

testModeration().catch(err => {
    console.error('Test failed:', err);
    process.exit(1);
});
