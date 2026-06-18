const { VertexAI } = require('@google-cloud/vertexai');

async function listModels() {
  const project = 'auto-492815';
  const location = 'asia-northeast3';
  
  process.env.GOOGLE_APPLICATION_CREDENTIALS = 'c:/Users/user/.antigravity/autoshorts/auto-492815-eb898d5907b9.json';

  const vertexAi = new VertexAI({ project, location });
  
  console.log("Testing gemini-1.5-pro...");
  try {
    const model = vertexAi.getGenerativeModel({ model: 'gemini-1.5-pro' });
    await model.generateContent("test");
    console.log("gemini-1.5-pro: WORKING");
  } catch (err) {
    console.error("gemini-1.5-pro: FAILED", err.message);
  }

  console.log("Testing gemini-1.5-flash...");
  try {
    const model = vertexAi.getGenerativeModel({ model: 'gemini-1.5-flash' });
    await model.generateContent("test");
    console.log("gemini-1.5-flash: WORKING");
  } catch (err) {
    console.error("gemini-1.5-flash: FAILED", err.message);
  }
}

listModels();
