const { YoutubeTranscript } = require('youtube-transcript');
const YoutubeTranscriptPlus = require('youtube-transcript-plus');
const fs = require('fs');

// MKBHD Video: "The Apple Vision Pro Review" - Known to have captions
const videoId = '86EyV3CeMiM';
const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;

function log(msg) {
    console.log(msg);
    fs.appendFileSync('debug_general_log.txt', msg + '\n');
}

async function testStrategies() {
    log(`Testing strategies for Known Good Video ID: ${videoId}`);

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
}

testStrategies();
