const { GoogleGenerativeAI } = require("@google/generative-ai");
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const modelsToTest = [
    "gemini-1.5-flash",
    "gemini-1.5-pro",
    "gemini-1.5-flash-latest",
    "gemini-1.5-pro-latest",
    "gemini-pro",
    "gemini-1.0-pro"
];

async function testModels() {
    console.log("--- Testing Models ---");
    let workingModel = null;

    for (const modelName of modelsToTest) {
        try {
            console.log(`Testing: ${modelName}...`);
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent("Hi");
            const response = await result.response;
            console.log(`✅ SUCCESS: ${modelName} is working!`);
            workingModel = modelName;
            break; // Stop after finding the first working one
        } catch (error) {
            console.log(`❌ FAILED: ${modelName} - ${error.message.split(' ')[0]}...`); // Log minimal error
        }
    }

    if (workingModel) {
        console.log(`\n🎉 RECOMMENDED MODEL: ${workingModel}`);
    } else {
        console.error("\n💀 NO WORKING MODELS FOUND. Please check your API Key plan/billing.");
    }
}

testModels();
