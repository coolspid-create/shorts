async function listModels() {
  const apiKey = 'AIzaSyCRYK5QOjRb6v-GaUDuvXGufTQvdl34-LY';
  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

  console.log("Listing models...");
  try {
    const res = await fetch(url);
    const data = await res.json();
    if (data.error) {
      console.log("Error:", data.error.message);
    } else if (data.models) {
      console.log("Models:", data.models.map(m => m.name).join(', '));
    } else {
      console.log("Response:", JSON.stringify(data));
    }
  } catch (err) {
    console.log("Fetch Error:", err.message);
  }
}

listModels();
