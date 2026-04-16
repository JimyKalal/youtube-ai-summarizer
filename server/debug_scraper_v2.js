const scraper = require('youtube-caption-scraper');
const fs = require('fs');

function log(msg) {
    console.log(msg);
    fs.appendFileSync('debug_log_v2.txt', msg + '\n');
}

const videoId = 'oNPJN4z8FnM';

async function test() {
    log(`Type of scraper: ${typeof scraper}`);

    // Try calling directly
    try {
        log('Attempting to call scraper directly...');
        const captions = await scraper.getSubtitles({ videoID: videoId, lang: 'en' });
        log(`✅ Success (Direct Call)! Found ${captions.length} items.`);
    } catch (err) {
        log(`❌ Direct call failed: ${err.message}`);
    }
}

test();
