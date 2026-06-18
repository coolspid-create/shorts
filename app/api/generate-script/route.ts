import { NextResponse } from 'next/server';
import { generateGeminiTextVertex } from '@/lib/vertex';

export async function POST(req: Request) {
  try {
    const { planningResult, apiKey } = await req.json();

    // 기획안 분석하여 씬 개수 파악
    let sceneCount = 6;
    try {
      const planObj = typeof planningResult === 'string' ? JSON.parse(planningResult) : planningResult;
      if (planObj.scenes && Array.isArray(planObj.scenes)) {
        sceneCount = planObj.scenes.length;
      }
    } catch (e) {
      console.warn('[Script API] Failed to parse planning result for scene count, defaulting to 6');
    }

    const systemPrompt = `당신은 유튜브 숏츠 전문 대본 작가입니다. 제공된 기획안을 바탕으로 총 60초 분량의 매끄러운 대본을 작성하세요.
    
    [핵심 규칙]:
    1. 기획안의 장면 구성을 엄격히 유지할 것: 정확히 ${sceneCount}개의 장면으로 작성하세요.
    2. 장면 간 연결성(Continuity) 보장: 각 장면의 대본과 영상이 하나의 완성된 이야기처럼 흐르도록 자연스러운 전환 문구와 내용을 사용하세요.
    3. 글자 수 제한: 각 장면당 나레이션은 공백 포함 30~50자 이내로 맞추어 60초 내에 낭독이 가능하도록 하세요.
    4. 경어체 사용: 시청자에게 친근하면서도 신뢰감을 주는 '합니다' 또는 '해요'체의 경어체를 유지하세요.
    5. 이미지 프롬프트 최적화: 시각 묘사는 한국어(visual)와 영어(visual_en)로 작성하되, 영문 묘사는 Imagen 4 이미지 생성 AI가 주인공과 배경을 일관되게 그릴 수 있도록 구체적으로 작성하세요.
    
    출력은 반드시 다음 JSON 배열 형식으로만 응답하세요:
    [
      { 
        "scene": 1, 
        "text": "나레이션 대본", 
        "visual": "한국어 장면 묘사", 
        "visual_en": "Detailed English visual prompt" 
      },
      ...
    ]`;

    const userPrompt = `[기획안 내용]:\n${typeof planningResult === 'string' ? planningResult : JSON.stringify(planningResult, null, 2)}\n\n위 기획안의 ${sceneCount}개 장면 구성을 그대로 유지하면서, 장면 간 연결이 자연스러운 최종 대본을 작성해줘.`;

    const result = await generateGeminiTextVertex(systemPrompt, userPrompt, true, apiKey);

    return NextResponse.json({ success: true, scenes: result });
  } catch (error: any) {
    console.error('Vertex AI Script Error:', error);
    return NextResponse.json({ error: error.message || 'Failed to generate script' }, { status: 500 });
  }
}
