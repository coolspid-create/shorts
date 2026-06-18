export async function generatePlanning(apiKey: string, userPrompt: string, files?: {name: string, content?: string}[]) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
  
  const systemPrompt = `당신은 유튜브 숏츠 전문 기획자입니다. 사용자의 요청과 업로드된 자료를 바탕으로 60초 분량(총 8~9개 장면)의 숏츠 기획안을 작성해주세요. 
출력 형식은 다음의 JSON 구조를 포함한 텍스트여야 합니다:
{
  "title": "영상 제목",
  "concept": "핵심 컨셉 및 방향성 (60초 분량 강조)",
  "target_audience": "주 타겟층",
  "key_messages": ["메시지1", "메시지2"]
}
설명은 친절하고 전문적으로 작성해주세요. 기획안은 반드시 한 컷당 7초 내외의 흐름을 고려해야 합니다.`;

  const prompt = `[사용자 요청사항]: ${userPrompt}\n\n[참고 자료 내용]:\n${files?.map(f => `파일명: ${f.name}\n내용: ${f.content || '내용 확인 불가(바이너리 파일 등)'}`).join('\n\n---\n\n') || '별도 참고 자료 없음'}\n\n위 정보를 모두 종합하여 기획안을 작성해줘.`;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          { role: 'user', parts: [{ text: systemPrompt + "\n\n" + prompt }] }
        ],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 4096,
        }
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Failed to generate content');
    }

    const data = await response.json();
    return data.candidates[0].content.parts[0].text;
  } catch (err) {
    console.error('Gemini API Error:', err);
    throw err;
  }
}

export async function generateScript(apiKey: string, planningResult: string) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
  
  const systemPrompt = `당신은 유튜브 숏츠 대본 작가입니다. 제공된 기획안을 바탕으로 총 60초 분량의 대본을 작성하세요.
직관적이고 간결한 전달을 위해 다음 규칙을 엄격히 준수하십시오:
1. 총 8~9개의 장면(Scene)으로 구성할 것.
2. 각 장면당 글자 수는 반드시 공백 포함 20~25자 이내로 맞출 것.
3. 각 장면은 약 7초 정도의 낭독 시간을 가집니다.
4. 출력은 반드시 다음 JSON 배열 형식으로만 응답하세요:
[
  { "scene": 1, "text": "20~25자의 첫 번째 장면 대본", "visual": "장면 시각 묘사" },
  { "scene": 2, "text": "20~25자의 두 번째 장면 대본", "visual": "장면 시각 묘사" },
  ...
]`;

  const prompt = `[기획안 내용]:\n${planningResult}\n\n위 기획안을 바탕으로 60초 분량, 장면당 20~25자의 대본을 JSON 형식으로 작성해줘.`;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          { role: 'user', parts: [{ text: systemPrompt + "\n\n" + prompt }] }
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 4096,
          response_mime_type: "application/json",
        }
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Failed to generate script');
    }

    const data = await response.json();
    const text = data.candidates[0].content.parts[0].text;
    return JSON.parse(text);
  } catch (err) {
    console.error('Gemini API Error (Script):', err);
    throw err;
  }
}
