const { VertexAI } = require('@google-cloud/vertexai');
const { PredictionServiceClient, helpers } = require('@google-cloud/aiplatform');

async function diagnoseProject(name, projectId, keyPath) {
  console.log(`\n--- Diagnosing Project: ${name} (${projectId}) ---`);
  console.log(`Key Path: ${keyPath}`);
  
  process.env.GOOGLE_APPLICATION_CREDENTIALS = keyPath;
  const location = 'us-central1';
  
  // 1. Test Gemini (Text)
  const vertexAi = new VertexAI({ project: projectId, location });
  try {
    const model = vertexAi.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const response = await model.generateContent({ contents: [{ role: 'user', parts: [{ text: 'hi' }] }] });
    console.log(`[Gemini] PASS`);
  } catch (e) {
    console.log(`[Gemini] FAIL: ${e.message.substring(0, 100)}`);
  }

  // 2. Test Imagen (Image)
  const imageClient = new PredictionServiceClient({ apiEndpoint: `${location}-aiplatform.googleapis.com` });
  const modelName = 'imagen-3.0-generate-001';
  const endpoint = `projects/${projectId}/locations/${location}/publishers/google/models/${modelName}`;
  try {
    const instanceValue = helpers.toValue({ prompt: 'a tiny kitten' });
    const parameters = helpers.toValue({ sample_count: 1 });
    await imageClient.predict({ endpoint, instances: [instanceValue], parameters });
    console.log(`[Imagen] PASS`);
  } catch (e) {
    console.log(`[Imagen] FAIL: ${e.message.substring(0, 100)}`);
  }
}

async function run() {
  const p1 = 'auto-492815';
  const k1 = 'c:/Users/user/.antigravity/autoshorts/auto-492815-eb898d5907b9.json';
  
  const p2 = 'autoshorts-492809';
  const k2 = 'c:/Users/user/.antigravity/autoshorts/autoshorts-492809-6f988edeab09.json';

  await diagnoseProject('Project A (Currently in .env)', p1, k1);
  await diagnoseProject('Project B (Secondary)', p2, k2);
}

run();
