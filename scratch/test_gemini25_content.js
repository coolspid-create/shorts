async function testGemini25() {
  const apiKey = 'AIzaSyCRYK5QOjRb6v-GaUDuvXGufTQvdl34-LY';
  const model = 'gemini-2.5-flash';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  console.log(`--- TESTING ${model} WITH REAL PROMPT ---`);
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: 'Write a 1-line joke about AI.' }] }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 100
        }
      })
    });
    const data = await response.json();
    if (data.error) {
      console.log(`❌ [FAILED]: ${data.error.code} - ${data.error.message}`);
    } else {
      console.log(`✅ [SUCCESS]: ${data.candidates[0].content.parts[0].text}`);
    }
  } catch (e) {
    console.log(`❌ [ERROR]: ${e.message}`);
  }
}

testGemini25();
