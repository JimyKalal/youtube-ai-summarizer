const ytdl = require('@distube/ytdl-core');
const fs = require('fs');

const videoUrl = 'https://www.youtube.com/watch?v=a83mfwd_6nU';

async function testAudio() {
    console.log(`Testing audio fetch for: ${videoUrl}`);
    try {
        const info = await ytdl.getInfo(videoUrl);
        console.log(`✅ Video Title: ${info.videoDetails.title}`);
        console.log(`✅ Duration: ${info.videoDetails.lengthSeconds}s`);

        const format = ytdl.chooseFormat(info.formats, { quality: 'lowestaudio' });
        if (format) {
            console.log(`✅ Found Audio Format: ${format.container} / ${format.audioBitrate}kbps`);
            console.log(`URL: ${format.url}`);
        } else {
            console.log('❌ No audio format found.');
        }
    } catch (err) {
        console.log(`❌ Error: ${err.message}`);
    }
}

testAudio();
