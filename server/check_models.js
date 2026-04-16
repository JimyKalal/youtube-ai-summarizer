const { GoogleGenerativeAI } = require("@google/generative-ai");
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function listModels() {
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" }); // Dummy init to get client
        // Actually the SDK doesn't expose listModels directly on the client instance in all versions, 
        // but typically we can try to guess or just test 'gemini-1.5-flash' which is standard.
        // Wait, the error message suggested: "Call ListModels to see the list..."
        // In the Node SDK, it's usually via the AIStudio/GoogleAuth, but simpler:
        // Let's just try to generate content with 'gemini-1.5-flash' to see if THAT works, 
        // as it is the standard high-context model.

        console.log("Testing gemini-1.5-flash...");
        const flash = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const result = await flash.generateContent("Hello");
        console.log("gemini-1.5-flash is WORKING. Response:", result.response.text());

        console.log("\nTesting gemini-1.5-pro-latest...");
        const pro = genAI.getGenerativeModel({ model: "gemini-1.5-pro-latest" });
        const resultPro = await pro.generateContent("Hello");
        console.log("gemini-1.5-pro-latest is WORKING. Response:", resultPro.response.text());

    } catch (error) {
        console.error("Error/Model check failed:", error.message);
    }
}

listModels();
