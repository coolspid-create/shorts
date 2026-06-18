import { NextResponse } from 'next/server';
import { generateGeminiTextVertex } from '@/lib/vertex';

export async function POST(req: Request) {
  try {
    const { scenes, apiKey } = await req.json();

    const systemPrompt = `당신은 영상 연출가입니다. 각 장면의 텍스트와 시각 묘사를 바탕으로 카메라 무브먼트(Motion) 파라미터를 JSON으로 생성하세요.
사용 가능한 모션: "Zoom In", "Zoom Out", "Pan Left", "Pan Right", "Tilt Up", "Tilt Down", "Static".
각 장면에 대해 0.0에서 1.0 사이의 속도(Speed)값도 함께 지정하세요.
출력 형식:
[
  { "scene": 1, "motion": "Zoom In", "speed": 0.5 },
  ...
]`;

    const userPrompt = `[장면 데이터]:\n${JSON.stringify(scenes, null, 2)}\n\n위 장면들에 대한 카메라 모션을 결정해줘.`;

    const result = await generateGeminiTextVertex(systemPrompt, userPrompt, true, apiKey);

    return NextResponse.json({ success: true, motions: result });
  } catch (error: any) {
    console.error('Motion API Error:', error);
    return NextResponse.json({ error: error.message || 'Failed to generate motion' }, { status: 500 });
  }
}
