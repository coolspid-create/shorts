const { TextToSpeechClient } = require('@google-cloud/text-to-speech');

async function testTTS() {
  const project = 'autoshorts-492809';
  process.env.GOOGLE_APPLICATION_CREDENTIALS = 'c:/Users/user/.antigravity/autoshorts/autoshorts-492809-6f988edeab09.json';

  console.log(`Testing TTS with Project: ${project}`);
  try {
    const ttsClient = new TextToSpeechClient();
    const [response] = await ttsClient.synthesizeSpeech({
      input: { text: "Hello from AutoShorts" },
      voice: { languageCode: 'en-US', ssmlGender: 'NEUTRAL' },
      audioConfig: { audioEncoding: 'MP3' },
    });
    console.log(`[SUCCESS] Generated ${response.audioContent.length} bytes of audio`);
  } catch (err) {
    console.log(`[FAILED] ${err.message}`);
  }
}

testTTS();
