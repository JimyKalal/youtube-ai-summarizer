const scraper = require('youtube-caption-scraper');
const fs = require('fs');

function log(msg) {
    console.log(msg);
    fs.appendFileSync('debug_log_v3.txt', msg + '\n');
}

const videoId = 'oNPJN4z8FnM';

async function test() {
    log(`Type of scraper: ${typeof scraper}`);

    // Try calling directly as function
    try {
        log('Attempting to call scraper variable as a function...');
        const captions = await scraper({ videoID: videoId, lang: 'en' });
        log(`✅ Success (scraper()): Found ${captions.length} items.`);
    } catch (err) {
        log(`❌ scraper() failed: ${err.message}`);
    }
}

test();
