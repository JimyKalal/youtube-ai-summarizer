const scraper = require('youtube-caption-scraper');
const fs = require('fs');

function log(msg) {
    console.log(msg);
    fs.appendFileSync('debug_log_v4.txt', msg + '\n');
}

const videoId = 'oNPJN4z8FnM';

async function test() {
    try {
        log('Instantiating scraper class...');
        const instance = new scraper();
        log('Instance created.');

        log('Instance keys: ' + Object.keys(instance).join(', '));
        log('Prototype keys: ' + Object.getOwnPropertyNames(Object.getPrototypeOf(instance)).join(', '));

    } catch (err) {
        log(`❌ Instantiation failed: ${err.message}`);
    }
}

test();
