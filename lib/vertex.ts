import { PredictionServiceClient, helpers } from '@google-cloud/aiplatform';
import { VertexAI } from '@google-cloud/vertexai';
import { TextToSpeechClient } from '@google-cloud/text-to-speech';

// For Vertex AI, the client automatically picks up GOOGLE_APPLICATION_CREDENTIALS
const imageClient = new PredictionServiceClient({
  apiEndpoint: 'us-central1-aiplatform.googleapis.com',
});

/**
 * Imagen 3를 위한 프롬프트 최적화 함수 (Gemini 활용)
 */
export async function optimizePromptForImagen(userPrompt: string, step: string = 'general', hasReferenceImage: boolean = false) {
  let systemPrompt = '';
  
  if (step === 'character') {
    systemPrompt = `You are an expert prompt engineer for Imagen 3. 
       Transform the user's request into a detailed, professional English image generation prompt.
       
       REQUIREMENTS for 'character' step:
       1. The result MUST be a character sheet showing 4 DISTINCT views: Front, Back, Left Side, and Right Side.
       2. Use a clean, solid WHITE background.
       3. The character must be consistent across all views.
       4. Style should be stylized/3D/cartoon as requested, NOT realistic human unless specified.
       5. Describe the character's clothing, features, and colors in detail.
       6. NO TEXT, NO LABELS, NO WORDS in the image.
       7. Output ONLY the optimized English prompt text.`;
  } else if (step === 'rescue') {
    systemPrompt = `EMERGENCY SAFETY OVERRIDE. The previous prompt was blocked by safety filters.
       Your task is to create a 100% SAFE, METAPHORICAL version of the user's request.
       
       STRICT RULES:
       1. NO humans, NO children, NO faces.
       2. NO literal danger, NO smoke, NO sharp objects, NO scary elements.
       3. Use INANIMATE OBJECTS or SYMBOLS only (e.g., a simple toy, a caution sign, a colorful background).
       4. Focus on clean, high-quality studio photography of a single harmless object.
       5. Keep it simple and positive.
       
       Output ONLY the sanitized English prompt text.`;
    systemPrompt = `You are an expert prompt engineer for Imagen 3. 
       Transform the user's request into a high-quality, descriptive English image generation prompt.
       
       ${hasReferenceImage ? "IMPORTANT: A reference image of a character is provided. Your prompt MUST describe the character from the reference image performing the actions or being in the environment described by the user. Maintain the character's appearance and style from the reference." : ""}
       
       CRITICAL RULES:
       1. NO TEXT, NO WORDS, NO LETTERS, NO LABELS, NO CAPTIONS in the image.
       2. Avoid generic collages. Create a single, focused scene.
       3. Emphasize lighting, texture, and cinematic composition.
       
       SAFETY GUIDELINE: Ensure the prompt is safe and does not contain any restricted keywords.
       
       Output ONLY the optimized English prompt text.`;
  }

  try {
    const optimized = await generateGeminiTextVertex(systemPrompt, userPrompt, false);
    return typeof optimized === 'string' ? optimized : userPrompt;
  } catch (e) {
    console.warn(`[Prompt Opt] Failed, using original: ${e.message}`);
    return userPrompt;
  }
}

/**
 * 전용 Imagen 4 이미지 생성 함수 (Vertex AI 전용)
 */
export async function generateImagen3(prompt: string, referenceImage?: string) {
  const project = process.env.GOOGLE_CLOUD_PROJECT_ID;
  const location = 'us-central1';
  const model = 'imagen-4.0-generate-001';
  const endpoint = `projects/${project}/locations/${location}/publishers/google/models/${model}`;

  const instance: any = { prompt };
  
  if (referenceImage) {
    instance.reference_images = [
      {
        reference_id: 1,
        reference_type: 'SUBJECT',
        image: {
          bytes_base64: referenceImage
        }
      }
    ];
  }

  const instanceValue = helpers.toValue(instance);
  const parameter = { 
    sample_count: 1, 
    aspect_ratio: '9:16',
    add_watermark: false,
    person_generation: 'allow_all'
  };
  const parameters = helpers.toValue(parameter);

  const [response] = await imageClient.predict({
    endpoint,
    instances: [instanceValue!],
    parameters,
  }, { timeout: 240000 }); // 4분 타임아웃 설정

  let predictions = response.predictions;
  
  // 1차 실패 시 (Safety Filter 차단 등) - Rescue 시도
  if (!predictions || predictions.length === 0) {
    console.warn(`[Imagen Engine] First attempt blocked. Attempting RESCUE prompt...`);
    const rescuePrompt = await optimizePromptForImagen(prompt, 'rescue');
    const rescueInstance = helpers.toValue({ prompt: rescuePrompt });
    
    const [rescueResponse] = await imageClient.predict({
      endpoint,
      instances: [rescueInstance!],
      parameters,
    }, { timeout: 240000 }); // Rescue 시도 시에도 4분 타임아웃 설정
    
    predictions = rescueResponse.predictions;
    
    if (!predictions || predictions.length === 0) {
      const errorDetail = JSON.stringify(rescueResponse, null, 2);
      console.error('[Imagen Engine] Rescue failed. Full response:', errorDetail);
      throw new Error(`이미지 생성 실패 (안전 필터 정책). 장면의 묘사를 순화해 보세요.`);
    }
  }
  
  const result = predictions[0] as any;
  if (result.bytesBase64) return result.bytesBase64;
  if (result.bytesBase64Encoded) return result.bytesBase64Encoded;
  
  const plainResult = helpers.fromValue(result) as any;
  if (plainResult && typeof plainResult === 'object') {
    if (plainResult.bytesBase64) return plainResult.bytesBase64;
    if (plainResult.bytesBase64Encoded) return plainResult.bytesBase64Encoded;
  }

  throw new Error(`Invalid image format received. Available keys: ${Object.keys(plainResult || result).join(', ')}`);
}

/**
 * Gemini 텍스트 생성 통합 함수 (Hybrid Auth)
 * - 1순위: Google AI Studio API Key (gemini-2.5-flash) - 최신
 * - 2순위: Vertex AI SDK (gemini-2.5-flash) - 백업
 */
export async function generateGeminiTextVertex(systemPrompt: string, userPrompt: string | any[], isJson: boolean = false, apiKey?: string) {
  const project = process.env.GOOGLE_CLOUD_PROJECT_ID;
  const location = 'us-central1';
  
  const effectiveApiKey = apiKey || process.env.GEMINI_API_KEY || 'AIzaSyCRYK5QOjRb6v-GaUDuvXGufTQvdl34-LY';
  
  // 1. Google AI Studio (API Key) 방식 시도
  if (effectiveApiKey) {
    try {
      console.log(`[Gemini Engine] Attempting with API Key (Model: gemini-2.5-flash)`);
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${effectiveApiKey}`;
      
      const contents = [{ 
        role: 'user', 
        parts: Array.isArray(userPrompt) ? userPrompt : [{ text: userPrompt }] 
      }];

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents,
          system_instruction: { parts: [{ text: systemPrompt }] },
          generation_config: {
            max_output_tokens: 8192,
            temperature: 0.7,
            response_mime_type: isJson ? "application/json" : "text/plain",
          }
        })
      });

      const data = await response.json();
      
      if (data.error) {
        console.warn(`[Gemini Engine] API Key attempt failed: ${data.error.message}`);
      } else {
        const result = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (result) {
          console.log('[Gemini Engine] Success with API Key');
          try {
            return isJson ? JSON.parse(result) : result;
          } catch (e) {
            const jsonMatch = result.match(/```json\n([\s\S]*?)\n```/) || result.match(/{[\s\S]*}/);
            if (jsonMatch) return JSON.parse(jsonMatch[1] || jsonMatch[0]);
            return result;
          }
        }
      }
    } catch (apiErr: any) {
      console.warn(`[Gemini Engine] API Key path critical error: ${apiErr.message}`);
    }
  }

  // 2. Vertex AI SDK 방식 시도 (백업)
  console.log(`[Gemini Engine] Fallback to Vertex AI (Project: ${project}, Model: gemini-2.5-flash)`);
  const vertexAi = new VertexAI({ project: project || 'auto-492815', location });
  const model = vertexAi.getGenerativeModel({
    model: 'gemini-2.5-flash',
    generationConfig: {
      maxOutputTokens: 8192,
      temperature: 0.7,
      responseMimeType: isJson ? "application/json" : "text/plain",
    },
    systemInstruction: systemPrompt,
  });

  const requestParts = Array.isArray(userPrompt) ? userPrompt : [{ text: userPrompt }];

  try {
    const response = await model.generateContent({
      contents: [{ role: 'user', parts: requestParts }]
    });
    
    const result = response.response.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!result) throw new Error('Vertex AI Result Empty');
    
    try {
      return isJson ? JSON.parse(result) : result;
    } catch (e) {
      if (isJson) {
        const jsonMatch = result.match(/```json\n([\s\S]*?)\n```/) || result.match(/{[\s\S]*}/);
        if (jsonMatch) return JSON.parse(jsonMatch[1] || jsonMatch[0]);
      }
      return result;
    }
  } catch (vertexErr: any) {
    console.error(`[Gemini Engine] Vertex AI failed: ${vertexErr.message}`);
    throw new Error(`AI 생성에 실패했습니다 (API Key 쿼터 초고 및 Vertex AI 접근 제한): ${vertexErr.message}`);
  }
}

/**
 * Google Cloud Text-to-Speech (Vertex AI 연동)
 */
/**
 * Google Cloud Text-to-Speech (Vertex AI 연동)
 */
export async function generateAudioVertex(text: string, voiceName: string = 'ko-KR-Neural2-A') {
  const projectId = process.env.GOOGLE_CLOUD_PROJECT_ID || 'auto-492815';
  const keyFilename = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  
  // 프로젝트 ID와 키 파일 경로를 명시적으로 설정하여 연동 안정성 확보
  const ttsClient = new TextToSpeechClient({ 
    projectId,
    keyFilename 
  });
  
  // 보이스 이름에 따른 언어 및 성별 매핑
  let languageCode = 'ko-KR';
  let ssmlGender: 'MALE' | 'FEMALE' | 'NEUTRAL' = 'FEMALE';
  
  if (voiceName.startsWith('en-US')) languageCode = 'en-US';
  if (voiceName.includes('-B') || voiceName.includes('-D')) ssmlGender = 'MALE';
  
  const [response] = await ttsClient.synthesizeSpeech({
    input: { text },
    voice: { languageCode, name: voiceName, ssmlGender },
    audioConfig: { audioEncoding: 'MP3' },
  });

  const audioContent = response.audioContent;
  if (!audioContent) throw new Error('Audio Content Empty');
  return Buffer.from(audioContent).toString('base64');
}
