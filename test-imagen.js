const { PredictionServiceClient, helpers } = require('@google-cloud/aiplatform');

async function testImagen() {
  const project = 'auto-492815';
  const location = 'us-central1';
  process.env.GOOGLE_APPLICATION_CREDENTIALS = 'c:/Users/user/.antigravity/autoshorts/auto-492815-eb898d5907b9.json';

  const client = new PredictionServiceClient({
    apiEndpoint: 'us-central1-aiplatform.googleapis.com',
  });

  const endpoint = `projects/${project}/locations/${location}/publishers/google/models/imagen-3.0-generate-001`;

  console.log("Testing Imagen 3...");
  try {
    const instance = helpers.toValue({ prompt: "a cute robot" });
    const parameters = helpers.toValue({ sample_count: 1 });
    const [response] = await client.predict({
      endpoint,
      instances: [instance],
      parameters,
    });
    console.log("[SUCCESS] Imagen response received");
  } catch (err) {
    console.log("[FAILED] Imagen Error:", err.message);
  }
}

testImagen();
