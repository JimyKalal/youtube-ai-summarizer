const puppeteer = require('puppeteer');

const videoUrl = 'https://www.youtube.com/watch?v=86EyV3CeMiM'; // MKBHD Video

async function scrapeTranscript() {
    console.log('Launching browser...');
    const browser = await puppeteer.launch({ headless: 'new' });
    const page = await browser.newPage();

    try {
        console.log(`Navigating to ${videoUrl}...`);
        await page.goto(videoUrl, { waitUntil: 'networkidle2' });

        // 1. Click "More" button in description (if description is collapsed)
        // Note: YouTube UI changes frequently. We'll try to find the transcript button.

        // Strategy: Look for the specific validated transcript logic or extracting from ytInitialPlayerResponse
        // Doing a deep extraction from the page variable

        const captions = await page.evaluate(() => {
            try {
                // Access the global player response object
                const playerResponse = ytInitialPlayerResponse;
                if (!playerResponse || !playerResponse.captions) return null;

                const tracks = playerResponse.captions.playerCaptionsTracklistRenderer.captionTracks;
                if (!tracks || tracks.length === 0) return null;

                // Return the first track (usually English/Default)
                return tracks[0].baseUrl;
            } catch (err) {
                return null;
            }
        });

        if (captions) {
            console.log(`✅ Found Caption Track URL: ${captions}`);
            // We could fetch this URL content here, but just finding it is a huge win.
        } else {
            console.log('❌ Could not find caption track in ytInitialPlayerResponse.');
        }

    } catch (err) {
        console.error('Error:', err);
    } finally {
        await browser.close();
    }
}

scrapeTranscript();
