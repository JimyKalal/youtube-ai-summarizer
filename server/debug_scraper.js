const { YoutubeTranscript } = require('youtube-transcript');
const YoutubeTranscriptPlus = require('youtube-transcript-plus');
const scraper = require('youtube-caption-scraper');
console.log('Scraper Export:', scraper); // Debug
const getSubtitles = scraper.getSubtitles || scraper;

const videoId = 'oNPJN4z8FnM'; // Video from screenshot
const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;

const fs = require('fs');

function log(msg) {
    console.log(msg);
    fs.appendFileSync('debug_log.txt', msg + '\n');
}

async function testStrategies() {
    log(`Testing strategies for Video ID: ${videoId}`);

    // Strategy 1: youtube-transcript
    try {
        log('\n--- Strategy 1: youtube-transcript ---');
        const transcript = await YoutubeTranscript.fetchTranscript(videoUrl);
        log(`✅ Success! Found ${transcript.length} items.`);
    } catch (err) {
        log(`❌ Failed: ${err.message}`);
    }

    // Strategy 2: youtube-transcript-plus
    try {
        log('\n--- Strategy 2: youtube-transcript-plus ---');
        const transcript = await YoutubeTranscriptPlus.fetchTranscript(videoUrl);
        log(`✅ Success! Found ${transcript.length} items.`);
    } catch (err) {
        log(`❌ Failed: ${err.message}`);
    }

    // Strategy 3: youtube-caption-scraper
    try {
        log('\n--- Strategy 3: youtube-caption-scraper ---');
        // Inspect scraper
        log(`Scraper type: ${typeof scraper}`);
        if (typeof scraper === 'function') {
            try {
                // Try as function
                const captions = await scraper.getSubtitles({ videoID: videoId, lang: 'en' });
                log(`✅ Success (method A)! Found ${captions.length} items.`);
            } catch (e1) {
                log(`Method A failed: ${e1.message}`);
                try {
                    // Try as class
                    const instance = new scraper();
                    const captions = await instance.getSubtitles({ videoID: videoId, lang: 'en' });
                    log(`✅ Success (method B)! Found ${captions.length} items.`);
                } catch (e2) {
                    log(`Method B failed: ${e2.message}`);
                }
            }
        } else {
            const getSub = scraper.getSubtitles;
            if (getSub) {
                const captions = await getSub({ videoID: videoId, lang: 'en' });
                log(`✅ Success (method C)! Found ${captions.length} items.`);
            } else {
                log('Could not find getSubtitles on scraper export');
            }
        }
    } catch (err) {
        log(`❌ Failed: ${err.message}`);
    }
}

testStrategies();
