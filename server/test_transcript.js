const { YoutubeTranscript } = require('youtube-transcript');
const { YoutubeTranscript: YoutubeTranscriptPlus } = require('youtube-transcript-plus');

async function test() {
    console.log('Testing youtube-transcript...');
    try {
        // A short video with captions: "Graph algorithms in 1 minute" or similar
        const videoId = 'dQw4w9WgXcQ'; // Rick Roll (has captions?)
        // Or a meaningful one: 'jNQXAC9IVRw' (Me at the zoo - might not have auto captions everywhere)
        // Let's use a stable tech video ID if possible, or just catch error.

        // Using a known video with captions (Google I/O or similar) helps.
        // Let's try the user's likely intent or a random one.
        const url = 'https://www.youtube.com/watch?v=M7FIvfx5J10'; // "HTML in 100 Seconds"

        const data1 = await YoutubeTranscript.fetchTranscript(url);
        console.log(`youtube-transcript success! Length: ${data1.length}`);
    } catch (e) {
        console.log('youtube-transcript failed:', e.message);
    }

    console.log('Testing youtube-transcript-plus...');
    try {
        const url = 'https://www.youtube.com/watch?v=M7FIvfx5J10';
        const data2 = await YoutubeTranscriptPlus.fetchTranscript(url);
        console.log(`youtube-transcript-plus success! Length: ${data2.length}`);
    } catch (e) {
        console.log('youtube-transcript-plus failed:', e.message);
        console.log('It might be that the export name is different or it works differently.');
        try {
            const YTPlus = require('youtube-transcript-plus');
            console.log('Trying default export...');
            const data3 = await YTPlus.fetchTranscript(url);
            console.log(`youtube-transcript-plus default export success! Length: ${data3.length}`);
        } catch (e2) {
            console.log('youtube-transcript-plus default export failed:', e2.message);
        }
    }
}

test();
