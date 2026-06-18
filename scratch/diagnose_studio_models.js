async function testStudioModels() {
  const apiKey = 'AIzaSyCRYK5QOjRb6v-GaUDuvXGufTQvdl34-LY';
  const models = ['gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-1.5-pro'];

  console.log('--- TESTING GOOGLE AI STUDIO (API KEY) ---');
  for (const model of models) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: 'hi' }] }]
        })
      });
      const data = await response.json();
      if (data.error) {
        console.log(`❌ [FAILED] ${model}: ${data.error.message}`);
      } else {
        console.log(`✅ [SUCCESS] ${model} is working!`);
      }
    } catch (e) {
      console.log(`❌ [ERROR] ${model}: ${e.message}`);
    }
  }
}

testStudioModels();
