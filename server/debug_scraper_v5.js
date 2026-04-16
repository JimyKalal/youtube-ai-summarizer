const scraper = require('youtube-caption-scraper');
const fs = require('fs');

function log(msg) {
    console.log(msg);
    fs.appendFileSync('debug_log_v5.txt', msg + '\n');
}

const videoId = 'oNPJN4z8FnM';

async function test() {
    try {
        log('Instantiating scraper class...');
        const instance = new scraper();

        log('Attempting to call instance.scrap()...');
        // Guessing arguments. Usually libraries take { videoID, lang }
        try {
            const captions = await instance.scrap({ videoID: videoId, lang: 'en' });
            log(`✅ Success (scrap)! Found ${captions.length} items.`);
        } catch (e1) {
            log(`❌ scrap({videoID}) failed: ${e1.message}`);
            try {
                // Try just videoID string?
                const captions = await instance.scrap(videoId);
                log(`✅ Success (scrap(videoId))! Found ${captions.length} items.`);
            } catch (e2) {
                log(`❌ scrap(string) failed: ${e2.message}`);
            }
        }

    } catch (err) {
        log(`❌ Instantiation failed: ${err.message}`);
    }
}

test();
