const YoutubeTranscript = require('youtube-transcript').default;
const YoutubeTranscriptPlus = require('youtube-transcript-plus');

const videoUrl = 'https://www.youtube.com/watch?v=31k6AtW-b3Y';

async function testFetch() {
    console.log(`Testing fetch for: ${videoUrl}`);

    // Method 1: youtube-transcript
    try {
        console.log('--- Attempting Method 1: youtube-transcript ---');
        const transcript = await YoutubeTranscript.fetchTranscript(videoUrl);
        console.log(`Method 1 Success! Found ${transcript.length} items.`);
        console.log('Sample:', transcript[0]);
        return;
    } catch (err) {
        console.error('Method 1 Failed:', err.message);
    }

    // Method 2: youtube-transcript-plus
    try {
        console.log('--- Attempting Method 2: youtube-transcript-plus ---');
        const transcript = await YoutubeTranscriptPlus.fetchTranscript(videoUrl);
        console.log(`Method 2 Success! Found ${transcript.length} items.`);
        console.log('Sample:', transcript[0]);
    } catch (err) {
        console.error('Method 2 Failed:', err.message);
    }
}

testFetch();
