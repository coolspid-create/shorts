import { NextResponse } from 'next/server';
import { generateGeminiTextVertex } from '@/lib/vertex';

export async function POST(req: Request) {
  try {
    const { prompt, files, apiKey, sceneCount = 6 } = await req.json();

    const systemPrompt = `당신은 유튜브 숏츠 전문 기획자입니다. 사용자의 요청과 업로드된 자료를 분석하여 전체 60초 이내(정확히 ${sceneCount}개 장면)의 숏츠 기획안을 작성해주세요. 

    [핵심 규칙]:
    1. 각 장면의 지속 시간(time)은 반드시 **7초 이내**여야 합니다. 
    2. 전체 장면의 시간 합계는 **최대 60초**를 넘지 않아야 합니다.
    3. 씬의 개수는 요청하신 대로 정확히 ${sceneCount}개로 구성하세요.

    출력은 반드시 다음 JSON 형식을 엄격히 준수해야 합니다:
{
  "title": "영상 제목",
  "concept": "핵심 컨셉 및 방향성 (60초 분량 강조)",
  "target_audience": "주 타겟층",
  "key_messages": ["메시지1", "메시지2"],
  "analysis": "제공된 자료에 대한 간략한 분석 내용",
  "scenes": [
    {
      "scene_number": 1,
      "time": "0-7s",
      "visual": "장면 시각 묘사",
      "audio_script": "나레이션 또는 대사 내용",
      "purpose": "장면의 의도"
    }
  ]
}
규칙: 
1. 텍스트 내용에 불필요한 #, * 등의 마크다운 기호를 포함하지 마세요. 
2. JSON 객체 이외의 다른 텍스트는 출력하지 마세요.
3. 기획안은 전문적이면서도 시청자의 흥미를 끌 수 있도록 구성하세요.`;

    const userPromptParts: any[] = [
      { text: `[사용자 요청사항]: ${prompt}\n\n[참고 자료 분석 요청]: 아래 제공된 파일들을 분석하여 위 JSON 구조에 맞춰 기획안을 작성해줘.` }
    ];

    if (files && files.length > 0) {
      files.forEach((file: any) => {
        if (file.type === 'application/pdf' || (file.type && file.type.startsWith('image/'))) {
          userPromptParts.push({
            inlineData: {
              data: file.content,
              mimeType: file.type
            }
          });
        } else {
          userPromptParts.push({ 
            text: `\n---\n[파일명: ${file.name}]\n내용:\n${file.content || '내용 없음'}\n---` 
          });
        }
      });
    }

    const result = await generateGeminiTextVertex(systemPrompt, userPromptParts, true, apiKey);


    return NextResponse.json({ success: true, result });
  } catch (error: any) {
    console.error('Vertex AI Planning Error:', error);
    return NextResponse.json({ error: error.message || 'Failed to generate planning' }, { status: 500 });
  }
}
