const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

async function listModels() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.error("No API Key found in .env");
        return;
    }

    try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
        const response = await fetch(url);

        if (!response.ok) {
            console.error(`Error: ${response.status} ${response.statusText}`);
            const text = await response.text();
            console.error(text);
            return;
        }

        const data = await response.json();

        console.log("--- Available Models ---");
        if (data.models) {
            data.models.forEach(m => {
                if (m.name.includes("flash")) console.log(m.name);
            });
        } else {
            console.log("No models found in response.");
        }
    } catch (error) {
        console.error("Fetch error:", error.message);
    }
}

listModels();
