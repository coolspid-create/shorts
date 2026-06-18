const { generateGeminiTextVertex } = require('./lib/vertex');
require('dotenv').config({ path: '.env.local' });

async function verifyFinal() {
  const sys = "You are a helpful assistant.";
  const usr = "Please say 'Final integration test successful!'";
  
  try {
    const result = await generateGeminiTextVertex(sys, usr, false);
    console.log('--- FINAL INTEGRATION RESULT ---');
    console.log(result);
  } catch (e) {
    console.error('FINAL TEST FAILED:', e.message);
  }
}
verifyFinal();
