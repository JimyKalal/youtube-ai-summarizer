const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

async function check() {
    const apiKey = process.env.GEMINI_API_KEY;
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

    try {
        const response = await fetch(url);
        const data = await response.json();
        const names = data.models ? data.models.map(m => m.name) : [];

        const targets = [
            "models/gemini-1.5-flash",
            "models/gemini-1.5-flash-8b",
            "models/gemini-1.5-pro",
            "models/gemini-pro",
            "models/gemini-2.0-flash-exp",
            "models/gemini-2.5-flash-lite"
        ];

        console.log("--- Model Availability Check ---");
        targets.forEach(t => {
            const found = names.find(n => n === t || n === t.replace("models/", ""));
            console.log(`${t}: ${found ? "✅ AVAILABLE" : "❌ MISSING"}`);
        });

    } catch (e) {
        console.error(e.message);
    }
}

check();
