/**
 * Vertex AI 가용 모델 리스트 조회 (REST API 사용)
 */
async function listVertexModels() {
  const project = 'auto-492815';
  const location = 'us-central1';
  
  // Note: This requires auth. In local environment, we might not have the right token easily.
  // We'll use the Vertex AI SDK to test a few more specific "futuristic" model IDs.
  
  const { VertexAI } = require('@google-cloud/vertexai');
  const vertexAi = new VertexAI({ project, location });
  
  const testModels = [
    'gemini-2.5-flash',
    'gemini-3.1-pro-preview',
    'gemini-1.5-flash-002',
    'gemini-1.5-pro-002'
  ];

  console.log('--- TESTING VERTEX AI MODELS ---');
  for (const modelName of testModels) {
    try {
      const model = vertexAi.getGenerativeModel({ model: modelName });
      const request = { contents: [{ role: 'user', parts: [{ text: 'hi' }] }] };
      const response = await model.generateContent(request);
      const data = await response.response;
      console.log(`✅ [SUCCESS] ${modelName} is working in Vertex!`);
    } catch (e) {
      console.log(`❌ [FAILED] ${modelName}: ${e.message}`);
    }
  }
}

listVertexModels();
