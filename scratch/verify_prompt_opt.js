const { optimizePromptForImagen } = require('./lib/vertex');
require('dotenv').config({ path: '.env.local' });

async function verifyPromptOpt() {
  const userPrompt = "3d, 동물 캐릭터, 심플, 귀여움";
  
  console.log(`User Prompt: ${userPrompt}`);
  
  try {
    const optimized = await optimizePromptForImagen(userPrompt, 'character');
    console.log('\n--- OPTIMIZED PROMPT (Character) ---');
    console.log(optimized);
    
    if (optimized.toLowerCase().includes('sheet') && optimized.toLowerCase().includes('front')) {
       console.log('\n[PASS] Prompt includes character sheet requirements.');
    } else {
       console.log('\n[FAIL] Prompt missing key requirements.');
    }
  } catch (e) {
    console.error('PROMPT OPTIMIZATION FAILED:', e.message);
  }
}

verifyPromptOpt();
