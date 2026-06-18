async function listModels() {
  const apiKey = 'AIzaSyCRYK5QOjRb6v-GaUDuvXGufTQvdl34-LY';
  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
  
  try {
    const res = await fetch(url);
    const data = await res.json();
    console.log('--- AVAILABLE MODELS ---');
    if (data.models) {
      data.models.forEach(m => {
        console.log(`${m.name} (Methods: ${m.supportedGenerationMethods.join(', ')})`);
      });
    } else {
      console.log('No models found or error:', JSON.stringify(data, null, 2));
    }
  } catch (e) {
    console.error('Fetch error:', e.message);
  }
}
listModels();
