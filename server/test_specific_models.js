const { GoogleGenerativeAI } = require("@google/generative-ai");
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const models = [
    "gemini-2.0-flash-exp",
    "gemini-2.5-flash-lite-preview-09-2025",
    "gemini-2.5-flash-lite",
    "gemini-exp-1206"
];

async function test() {
    for (const m of models) {
        try {
            console.log(`Testing ${m}...`);
            const model = genAI.getGenerativeModel({ model: m });
            await model.generateContent("hi");
            console.log(`✅ SUCCESS: ${m}`);
        } catch (e) {
            console.log(`❌ FAIL: ${m} (${e.message.split('[')[1]?.split(']')[0] || e.message})`);
        }
    }
}

test();
