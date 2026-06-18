const { VertexAI } = require('@google-cloud/vertexai');
const fs = require('fs');

async function listModels() {
  const project = 'auto-492815';
  const location = 'us-central1';
  
  // Try to find the service account file
  const credentialsPath = 'auto-492815-eb898d5907b9.json';
  if (fs.existsSync(credentialsPath)) {
    process.env.GOOGLE_APPLICATION_CREDENTIALS = credentialsPath;
  }

  console.log(`Checking Vertex AI Models for ${project} in ${location}...`);
  const vertexAi = new VertexAI({ project, location });
  
  const modelsToTest = [
    'gemini-1.5-flash',
    'gemini-1.5-pro',
    'gemini-2.0-flash-001',
    'gemini-1.0-pro'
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
