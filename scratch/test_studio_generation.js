async function testGenerate() {
  const apiKey = 'AIzaSyCRYK5QOjRb6v-GaUDuvXGufTQvdl34-LY';
  const model = 'gemini-2.5-flash'; // Confirmed in list
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: 'Please say "Google AI Studio is working!"' }] }],
        generation_config: { temperature: 0.1 }
      })
    });
    
    const data = await res.json();
    console.log('--- TEST GENERATION RESULT ---');
    if (data.candidates && data.candidates[0].content) {
      console.log('SUCCESS:', data.candidates[0].content.parts[0].text);
    } else {
      console.log('FAILED:', JSON.stringify(data, null, 2));
    }
  } catch (e) {
    console.error('Fetch error:', e.message);
  }
}
testGenerate();
