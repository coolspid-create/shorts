const { generateImagen3 } = require('./lib/vertex');
require('dotenv').config({ path: '.env.local' });

async function testSafePrompt() {
  // Original problematic concept: Child in danger from toxic toy.
  // Safer metaphorical version: A broken toy on a table with a yellow caution triangle.
  const safePrompt = "A high-quality studio shot of a brightly colored plastic toy robot lying broken on a clean surface. Next to it, a small yellow 3D warning triangle icon. The lighting is slightly dramatic with long shadows. Proportional, clean, high resolution, cinematic product photography style.";
  
  console.log(`Testing Safe Prompt: ${safePrompt}`);
  
  try {
    const result = await generateImagen3(safePrompt);
    console.log('--- SUCCESS ---');
    console.log('Base64 length:', result.length);
  } catch (e) {
    console.error('--- FAILED ---');
    console.error(e.message);
  }
}

testSafePrompt();
