async function test() {
  const apiKey = 'AIzaSyCRYK5QOjRb6v-GaUDuvXGufTQvdl34-LY';
  const models = ['gemini-1.5-flash-latest', 'gemini-1.5-pro-latest', 'gemini-2.0-flash-exp'];
  
  for (const model of models) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'hi' }] }] })
      });
      const data = await res.json();
      console.log(`--- Model: ${model} ---`);
      if (data.error) console.log(`FAIL: ${data.error.message}`);
      else console.log('PASS');
    } catch (e) {
      console.log(`ERR: ${e.message}`);
    }
  }
}
test();
