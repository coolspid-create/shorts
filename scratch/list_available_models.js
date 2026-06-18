async function listAllModels() {
  const apiKey = 'AIzaSyCRYK5QOjRb6v-GaUDuvXGufTQvdl34-LY';
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
    const data = await response.json();
    console.log('--- AVAILABLE MODELS ---');
    if (data.models) {
      data.models.forEach(m => {
        console.log(`- ${m.name} (${m.displayName})`);
      });
    } else {
      console.log('No models found:', JSON.stringify(data));
    }
  } catch (e) {
    console.log('Error listing models:', e.message);
  }
}

listAllModels();
