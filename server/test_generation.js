const { GoogleGenerativeAI } = require("@google/generative-ai");
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const candidates = [
    "gemini-2.0-flash-exp",
    "gemini-1.5-flash-8b",
    "gemini-1.5-flash-latest",
    "gemini-1.0-pro",
    "gemini-pro"
];

// Add the 2.5 one if we saw it
candidates.unshift("gemini-2.5-flash-lite-preview-09-2025");

async function findWorking() {
    console.log("Searching for a working model...");
    for (const modelName of candidates) {
        try {
            process.stdout.write(`Testing ${modelName} ... `);
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent("Test");
            const response = await result.response;
            console.log(`✅ WORKS! Response: ${response.text().trim()}`);
            console.log(`\n!!! USE THIS MODEL: ${modelName} !!!\n`);
            return;
        } catch (e) {
            console.log(`❌ FAIL (${e.message.split(' ')[0]}...)`);
        }
    }
    console.log("No working models found in candidate list.");
}

findWorking();
