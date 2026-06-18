import { NextResponse } from 'next/server';
import { generateImagen3, optimizePromptForImagen } from '@/lib/vertex';

export const maxDuration = 300;

export async function POST(req: Request) {
  try {
    const { prompt, referenceImage, step } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    // AI를 사용하여 프롬프트 최적화 (특히 한글 프롬프트 대응 및 캐릭터 시트 구성 강화)
    console.log(`Optimizing prompt for step: ${step || 'general'}`);
    const optimizedPrompt = await optimizePromptForImagen(prompt, step, !!referenceImage);
    console.log(`Optimized prompt: ${optimizedPrompt}`);

    // 디버깅을 위해 파일에 기록 (Scene 2 실패 원인 파악용)
    try {
      const fs = require('fs');
      const logMsg = `[${new Date().toISOString()}] Step: ${step || 'general'}\nOriginal: ${prompt}\nOptimized: ${optimizedPrompt}\n---\n`;
      fs.appendFileSync('scratch/last_prompts.log', logMsg);
    } catch (e) {}

    console.log(`Generating image for optimized prompt: ${optimizedPrompt}${referenceImage ? ' (with reference image)' : ''}`);
    const base64Image = await generateImagen3(optimizedPrompt, referenceImage);
    
    if (!base64Image) {
      console.error('No base64 image returned from generateImagen3');
      throw new Error('Image generation returned empty data');
    }

    console.log(`Image generated successfully. Base64 length: ${base64Image.length}`);

    return NextResponse.json({ 
      success: true, 
      imageUrl: `data:image/png;base64,${base64Image}` 
    });
  } catch (error: any) {
    console.error('Image Generation API Error:', error);
    return NextResponse.json({ 
      error: error.message || 'Failed to generate image' 
    }, { status: 500 });
  }
}
