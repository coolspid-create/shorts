const { PredictionServiceClient, helpers } = require('@google-cloud/aiplatform');

async function testImagenStructure() {
  const project = 'auto-492815';
  const keyPath = 'c:/Users/user/.antigravity/autoshorts/auto-492815-eb898d5907b9.json';
  process.env.GOOGLE_APPLICATION_CREDENTIALS = keyPath;

  const imageClient = new PredictionServiceClient({
    apiEndpoint: 'us-central1-aiplatform.googleapis.com',
  });

  const location = 'us-central1';
  const model = 'imagen-3.0-generate-001';
  const endpoint = `projects/${project}/locations/${location}/publishers/google/models/${model}`;

  const instance = { prompt: 'a cute small robot, watercolor style' };
  const instanceValue = helpers.toValue(instance);
  
  const parameter = { 
    sample_count: 1, 
    aspect_ratio: '1:1',
    add_watermark: false,
  };
  const parameters = helpers.toValue(parameter);

  try {
    console.log(`Testing Imagen on project: ${project}`);
    const [response] = await imageClient.predict({
      endpoint,
      instances: [instanceValue],
      parameters,
    });

    console.log('--- RAW PREDICTIONS ---');
    if (response.predictions && response.predictions.length > 0) {
      const pred = response.predictions[0];
      // Log structure without the massive base64 string
      const summary = {};
      for (const key in pred) {
        if (typeof pred[key] === 'string' && pred[key].length > 100) {
          summary[key] = `STRING(length:${pred[key].length})`;
        } else {
          summary[key] = pred[key];
        }
      }
      console.log('Prediction[0] summary:', JSON.stringify(summary, null, 2));
      
      const plain = helpers.fromValue(pred);
      const plainSummary = {};
      for (const key in plain) {
        if (typeof plain[key] === 'string' && plain[key].length > 100) {
          plainSummary[key] = `STRING(length:${plain[key].length})`;
        } else {
          plainSummary[key] = plain[key];
        }
      }
      console.log('Plain summary:', JSON.stringify(plainSummary, null, 2));
    } else {
      console.log('No predictions returned.');
    }
  } catch (e) {
    console.error('IMAGEN TEST FAILED:', e.message);
  }
}

testImagenStructure();
