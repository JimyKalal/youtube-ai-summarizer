const { YoutubeTranscript } = require('youtube-transcript');
const fs = require('fs');

const videoUrl = 'https://www.youtube.com/watch?v=a83mfwd_6nU';

function log(msg) {
    console.log(msg);
    fs.appendFileSync('debug_deep_log.txt', typeof msg === 'object' ? JSON.stringify(msg, null, 2) + '\n' : msg + '\n');
}

async function test() {
    log(`Testing deep fetch for: ${videoUrl}`);
    try {
        const transcript = await YoutubeTranscript.fetchTranscript(videoUrl);
        log(`Create Status: Success`);
        log(`Type: ${typeof transcript}`);
        log(`Is Array: ${Array.isArray(transcript)}`);
        log(`Length: ${transcript ? transcript.length : 'N/A'}`);

        if (transcript && transcript.length > 0) {
            log('First Item:');
            log(transcript[0]);

            const text = transcript.map(item => item.text).join(' ');
            log(`Extracted Text Length: ${text.length}`);
            log(`Snippet: ${text.substring(0, 100)}...`);
        } else {
            log('Transcript is empty array or null.');
        }

    } catch (err) {
        log(`❌ Error: ${err.message}`);
        log(`Error Object:`);
        log(err);
    }
}

test();
