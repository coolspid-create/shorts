const { VertexAI } = require('@google-cloud/vertexai');
require('dotenv').config({ path: '.env.local' });

async function listModels() {
  const project = 'auto-492815';
  const location = 'us-central1';
  
  console.log(`Checking Vertex AI Models for ${project} in ${location}...`);
  const vertexAi = new VertexAI({ project, location });
  
  // vertexai SDK doesn't have a direct 'listModels' like AI Studio, 
  // but we can test common model names to see what works.
  const modelsToTest = [
    'gemini-1.5-flash',
    'gemini-1.5-flash-001',
    'gemini-1.5-flash-002',
    'gemini-1.5-pro',
    'gemini-2.0-flash',
    'gemini-2.0-flash-001'
  ];

  for (const modelName of modelsToTest) {
    try {
      const model = vertexAi.getGenerativeModel({ model: modelName });
      const result = await model.generateContent({ contents: [{ role: 'user', parts: [{ text: 'hi' }] }] });
      console.log(`✅ [SUCCESS] ${modelName} is available.`);
    } catch (e) {
      console.log(`❌ [FAILED] ${modelName}: ${e.message.split('\n')[0]}`);
    }
  }
}

listModels();
