const { VertexAI } = require('@google-cloud/vertexai');

async function test() {
  const project = 'auto-492815';
  const location = 'us-central1';
  process.env.GOOGLE_APPLICATION_CREDENTIALS = 'c:/Users/user/.antigravity/autoshorts/auto-492815-eb898d5907b9.json';

  console.log(`Testing Project: ${project} in ${location}`);
  const vertexAi = new VertexAI({ project, location });
  
  const modelId = 'gemini-1.5-flash-001';
  console.log(`Trying model: ${modelId}`);
  try {
    const model = vertexAi.getGenerativeModel({ model: modelId });
    const res = await model.generateContent("hello");
    console.log(`[SUCCESS] Result: ${res.response.candidates[0].content.parts[0].text}`);
  } catch (err) {
    console.log(`[FAILED] ${err.message}`);
  }
}

test();
