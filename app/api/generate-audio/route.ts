import { NextResponse } from 'next/server';
import { generateAudioVertex } from '@/lib/vertex';

export async function POST(req: Request) {
  try {
    const { text, voiceName } = await req.json();

    if (!text) {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    const base64Audio = await generateAudioVertex(text, voiceName);
    console.log(`Audio generated successfully. Base64 length: ${base64Audio.length}`);

    return NextResponse.json({ 
      success: true, 
      audioUrl: `data:audio/mpeg;base64,${base64Audio}` 
    });
  } catch (error: any) {
    console.error('TTS API Error:', error);
    return NextResponse.json({ 
      error: error.message || 'Failed to generate audio' 
    }, { status: 500 });
  }
}
