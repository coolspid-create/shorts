const { GoogleGenAI } = require('@google/genai');

async function test() {
  const project = 'auto-492815';
  const location = 'us-central1';
  
  process.env.GOOGLE_APPLICATION_CREDENTIALS = 'c:/Users/user/.antigravity/autoshorts/auto-492815-eb898d5907b9.json';

  // For @google/genai to use Vertex AI, we need to pass the right options
  const genAI = new GoogleGenAI({
    project,
    location,
  }, {
    auth_type: 'vertex_ai'
  });

  console.log("Testing with new SDK...");
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro-002' });
    const result = await model.generateContent("hello");
    console.log("Success with new SDK:", result.response.text());
  } catch (err) {
    console.error("Error with new SDK:", err.message);
  }
}

test();
