export interface ManualContent {
  user: string;
  tech: string;
  guide: string[];
}

export const STEP_MANUALS: Record<string, ManualContent> = {
  '01_planning': {
    user: "- 숏츠의 핵심 주제를 1~2문장으로 명확히 입력하세요.\n- 영상은 60초 이내로 제작되도록 강제 설정됩니다 (한 컷당 약 7초, 총 8~9개 장면).\n- Vertex AI (Gemini 2.5 Pro)가 분석한 최적의 고품질 기획안을 제공합니다.",
    tech: "- 모델: Google Vertex AI (Gemini 2.5 Pro)\n- 인프라: GCP Paid Tier (고가용성 확보)\n- 분석: 최신 안정화 모델을 통한 정밀 기획 논리 적용\n- 검증: 숏츠 최적화 템플릿 및 장면 전환 논리 검증",
    guide: [
      "주제 선정: 타겟 시청자가 궁금해할 만한 자극적이거나 정보성 있는 키워드 선택",
      "프롬프트 입력: '최근 AI 동향', '5분 아침 루틴' 등 구체적인 소재 입력",
      "기획안 검토: 생성된 8~9개 장면의 흐름이 논리적인지 확인",
      "업로드 버튼 활용: 참고할 PDF나 텍스트 파일이 있다면 하단 Upload 기능을 사용하세요"
    ]
  },
  '02_script': {
    user: "- 대본은 총 60초(약 8~9장면)로 자동 구성됩니다.\n- 장면당 20~25자 이내로 자동 조절되어 숏츠 가독성이 극대화됩니다.\n- Gemini 2.5 Pro가 기획 의도를 완벽히 반영한 대본을 생성합니다.",
    tech: "- 모델: Google Vertex AI (Gemini 2.5 Pro)\n- 형식: JSON Structured Output (스키마 강제)\n- 데이터: 타임라인 동기화형 대본 데이터\n- 검수: 글자 수 및 낭독 시간 자동 보정 레이어 적용",
    guide: [
      "장면 확인: 각 씬(Scene)의 나레이션 내용이 입에 잘 붙는지 확인",
      "수동 수정: 너무 긴 문장은 25자 이내로 줄여 가독성 확보",
      "시각 효과 체크: 대본 옆에 제안된 비주얼 묘사가 기획 의도와 맞는지 확인",
      "Confirm 버튼: 확인된 장면부터 순차적으로 확정(Confirm) 처리"
    ]
  },
  '03_character': {
    user: "- 캐릭터 전신 샷(앞/뒤/좌/우)을 Imagen 3 모델로 고품질 생성합니다.\n- 4분할 시트 통합 생성 방식으로 구도의 일관성을 보장합니다.",
    tech: "- 모델: Google Vertex AI (Imagen 3)\n- 해상도: High Fidelity (Character Sheet Profile)\n- 저장: GCP Cloud Storage & Drive 동기화\n- 일관성: 시각적 특징(의상, 헤어 등) 고정 알고리즘",
    guide: [
      "외형 묘사: '안경 쓴 20대 남자', '푸른색 후드티' 등 구체적인 외모 특징 입력",
      "통합 시트 활용: 생성된 한 장의 이미지에 4가지 구도가 모두 포함됩니다",
      "일관성 유지: 이 캐릭터 이미지는 이후 영상 변환의 기준점이 됩니다",
      "재생성 팁: 마음에 들지 않으면 프롬프트를 조금 더 상세히 수정하여 다시 동작(Generate) 시키세요"
    ]
  },
  '04_images': {
    user: "- 대본의 각 장면별로 최적화된 고해상도 이미지를 생성합니다.\n- 9:16 세로 비율로 숏츠 화면에 최적화된 구도를 제안합니다.",
    tech: "- 모델: Google Vertex AI (Imagen 3 / Gemini 2.5 Pro Optimize)\n- 비율: 9:16 (Vertical HD)\n- 프로세스: 장면별 프롬프트 자동 강화 및 렌더링\n- 일관성: Step 3 캐릭터 정보를 참조하여 시각적 연속성 확보",
    guide: [
      "장면 매칭: 1번 씬부터 8번 씬까지 각 이미지의 일관성 확인",
      "배경 일관성: 캐릭터 이미지만큼 배경의 분위기도 유사한지 체크",
      "고해상도 확인: 9:16 세로 비율이 숏츠 화면에 꽉 차는지 확인"
    ]
  },
  '05_motion': {
    user: "- 정지된 이미지에 생동감을 불어넣는 카메라 워킹 파라미터를 계산합니다.\n- 실제 촬영 기법(Zoom, Pan)을 모방하여 전문적인 연출을 추가합니다.",
    tech: "- 모델: Google Vertex AI (Gemini 2.5 Pro)\n- 데이터: Motion Vector JSON (X, Y, Z coordinates)\n- 제어: 물리 기반 카메라 무브먼트 값 산출\n- 검증: 영상 왜곡 방지 임계값 필터링 적용",
    guide: [
      "움직임 선택: 장면의 역동성에 따라 Zoom, Pan, Tilt 등을 적절히 배분",
      "속도 조절: 숏츠는 빠른 호흡이 중요하므로 약간 빠른 모션을 권장",
      "왜곡 주의: 배경이 복잡한 경우 큰 움직임은 피하는 것이 좋습니다"
    ]
  },
  '06_audio': {
    user: "- 구글 최고의 TTS 인프라를 사용하여 실제 성우 같은 오디오를 생성합니다.\n- 캐릭터와 어울리는 다양한 보이스 톤(Tone)을 지원합니다.",
    tech: "- API: Vertex AI / Google Cloud TTS (Neural)\n- 오디오: 44.1kHz High Fidelity MP3/WAV\n- 처리: 문맥 기반 억양 적용 (SSML 지원)\n- 싱크: 대본 타임스탬프와 1:1 매칭 데이터 생성",
    guide: [
      "성우 매칭: 캐릭터 외형과 어울리는 목소리 톤(발랄한, 차분한 등) 선택",
      "미리듣기: 생성 전 짧은 샘플로 발음이나 억양 확인",
      "자막 동기화 준비: 이 오디오 파일은 최종 구글 비즈(Vids) 편집에서 메인 트랙이 됩니다"
    ]
  },
  '07_video': {
    user: "- 이미지, 모션, 오디오가 결합된 최종 비디오 클립을 생성합니다.\n- GCP 인프라의 강력한 컴퓨팅 성능으로 렌더링 속도를 가속합니다.",
    tech: "- 모델: Vertex Video (Imagen Video / Flow Integration)\n- 포맷: MP4 (H.264 / HEVC)\n- 인프라: Google Cloud GPU Acceleration\n- 최종본: 각 장면별 고화질 숏츠 클립 완성",
    guide: [
      "렌더링 확인: 생성된 MP4 클립들이 자연스럽게 움직이는지 확인",
      "캐릭터 유지: 움직임 속에서도 캐릭터의 이목구비가 크게 무너지지 않는지 체크",
      "에셋 완성: 여기까지 완료되면 모든 개별 소스가 구글 드라이브에 준비됩니다"
    ]
  },
  '08_vids': {
    user: "- 모든 에셋이 구글 드라이브에 저장되었습니다. 이제 Google Vids를 통해 최종 영상을 조립하세요.\n- Vids의 'AI로 제작' 기능을 활용하거나 수동으로 에셋을 배치하여 숏츠를 고도화할 수 있습니다.",
    tech: "- 툴: Google Vids (Native Workspace App)\n- 에셋: GCP 인프라에서 생성된 고품질 에셋 일체\n- 워크플로우: Drive Asset Import -> Vids Timeline Layout -> Final Export",
    guide: [
      "Google Vids 실행: vids.google.com에 접속하여 새 프로젝트 생성",
      "드라이브 에셋 불러오기: 좌측 메뉴 'Insert' -> 'Drive'를 선택하여 본 프로젝트 폴더의 영상/음성 에셋 삽입",
      "타임라인 정렬: 1~8번 클립을 순서대로 배치하고 TTS 오디오와 싱크 맞추기",
      "자막 및 효과: Vids 내장 텍스트 도구로 자막을 추가하고 스타일리시한 전환 효과 적용",
      "최종 공유: 완성된 영상을 MP4로 다운로드하거나 구글 드라이브 링크로 직접 공유"
    ]
  }
};
