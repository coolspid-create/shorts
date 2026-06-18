'use client';

import React, { useState, useRef, useEffect } from 'react';
import styles from './ControlPanel.module.css';
import { 
  Play, Save, BookOpen, Settings, ShieldCheck, 
  Upload, File, Trash2, Loader2, CheckCircle, ChevronRight
} from 'lucide-react';
import { useStore } from '@/lib/store';
import { STEP_MANUALS } from '@/lib/manuals';
// import { generatePlanning, generateScript } from '@/lib/gemini';

const NEXT_STEP_MAP: Record<string, string> = {
  '01_planning': '02_script',
  '02_script': '03_character',
  '03_character': '04_images',
  '04_images': '05_motion',
  '05_motion': '06_audio',
  '06_audio': '07_video',
  '07_video': '08_vids',
};

export default function ControlPanel() {
  const { 
    geminiApiKey, 
    setStepStatus, 
    setStepData, 
    workflowData, 
    stepStatuses, 
    activeStepId, 
    setActiveStepId 
  } = useStore();

  const [stepFiles, setStepFiles] = useState<Record<string, any[]>>({});
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentSceneIdx, setCurrentSceneIdx] = useState(0);
  const [selectedVoice, setSelectedVoice] = useState('ko-KR-Neural2-A');
  const [isSaving, setIsSaving] = useState(false);
  const [sceneCount, setSceneCount] = useState(6);
  const [driveFolderUrl, setDriveFolderUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Helper to get files for current step
  const uploadedFiles = activeStepId ? (stepFiles[activeStepId] || []) : [];

  // Sync prompt when activeStepId changes
  useEffect(() => {
    if (activeStepId) {
      setPrompt(workflowData[activeStepId]?.prompt || '');
      
      // Step 06 진입 시 저장된 보이스 정보 동기화
      if (activeStepId === '06_audio' && workflowData['06_audio']?.voiceName) {
        setSelectedVoice(workflowData['06_audio'].voiceName);
      }
    }
  }, [activeStepId, workflowData]);

  if (!activeStepId) {
    return (
      <div className={styles.emptyContainer}>
        <div className={styles.emptyContent}>
          <h2>Ready to Create?</h2>
          <p>좌측 워크플로우에서 단계를 선택하여 숏츠 제작을 시작하세요.</p>
          <button 
            className={styles.primaryBtn}
            onClick={() => setActiveStepId('01_planning')}
          >
            Start with Planning <ChevronRight size={18} />
          </button>
        </div>
      </div>
    );
  }

  const handleRun = async () => {
    if (!geminiApiKey) {
      alert('API Key가 필요합니다. 설정 메뉴에서 입력해주세요.');
      return;
    }

    setIsGenerating(true);
    setStepStatus(activeStepId, 'RUNNING');
    const data = workflowData[activeStepId];

    try {
      if (activeStepId === '01_planning') {
        const response = await fetch('/api/generate-planning', {
          method: 'POST',
          body: JSON.stringify({ prompt, files: uploadedFiles, apiKey: geminiApiKey, sceneCount }),
        });
        const resData = await response.json();
        if (resData.error) throw new Error(resData.error);
        
        setStepData(activeStepId, { prompt, result: resData.result, files: uploadedFiles });
        setStepStatus(activeStepId, 'SUCCESS');
      } else if (activeStepId === '02_script') {
        const planningResultObj = workflowData['01_planning']?.result;
        if (!planningResultObj) throw new Error('기획안이 먼저 생성되어야 합니다.');
        
        const planningResult = typeof planningResultObj === 'object' 
          ? JSON.stringify(planningResultObj, null, 2) 
          : planningResultObj;
        
        const response = await fetch('/api/generate-script', {
          method: 'POST',
          body: JSON.stringify({ planningResult, apiKey: geminiApiKey }),
        });
        const resData = await response.json();
        if (resData.error) throw new Error(resData.error);

        setStepData(activeStepId, { scenes: resData.scenes, confirmedIdx: -1 });
        setStepStatus(activeStepId, 'SUCCESS');
        setCurrentSceneIdx(0);
      } else if (activeStepId === '03_character') {
        const imageFile = uploadedFiles.find(f => f.type?.startsWith('image/'));
        const referenceImage = imageFile ? imageFile.content : undefined;
        
        const response = await fetch('/api/generate-image', {
          method: 'POST',
          body: JSON.stringify({ prompt, referenceImage, step: 'character' }),
        });
        const resData = await response.json();
        if (resData.error) throw new Error(`Character generation failed: ${resData.error}`);
        
        setStepData(activeStepId, { prompt, imageUrl: resData.imageUrl });
        setStepStatus(activeStepId, 'SUCCESS');
      } else if (activeStepId === '04_images') {
        const scriptData = workflowData['02_script'];
        const charData = workflowData['03_character'];
        if (!scriptData) throw new Error('대본이 먼저 생성되어야 합니다.');

        // Step 4 may have its own uploaded reference character
        const step4Upload = uploadedFiles.find(f => f.type?.startsWith('image/'));
        const refImgBase64 = step4Upload ? step4Upload.content : (charData?.imageUrl?.includes('base64,') ? charData.imageUrl.split('base64,')[1] : undefined);

        const sceneImages: string[] = [];
        for (const scene of scriptData.scenes) {
          const mainPrompt = scene.visual_en || scene.visual;
          const response = await fetch('/api/generate-image', {
            method: 'POST',
            body: JSON.stringify({ 
              prompt: mainPrompt, 
              referenceImage: refImgBase64,
              step: 'general'
            }),
          });
          const resData = await response.json();
          if (resData.error) throw new Error(`Scene ${scene.scene} image failed: ${resData.error}`);
          sceneImages.push(resData.imageUrl);
        }

        setStepData(activeStepId, { images: sceneImages });
        setStepStatus(activeStepId, 'SUCCESS');
      } else if (activeStepId === '05_motion') {
        const scriptData = workflowData['02_script'];
        const response = await fetch('/api/generate-motion', {
          method: 'POST',
          body: JSON.stringify({ scenes: scriptData.scenes, apiKey: geminiApiKey }),
        });
        const resData = await response.json();
        if (resData.error) throw new Error(resData.error);

        setStepData(activeStepId, { motions: resData.motions });
        setStepStatus(activeStepId, 'SUCCESS');
      } else if (activeStepId === '06_audio') {
        const scriptData = workflowData['02_script'];
        const selectedVoice = data?.voiceName || 'ko-KR-Neural2-A';
        const sceneAudios: string[] = [];
        
        for (const scene of scriptData.scenes) {
          const response = await fetch('/api/generate-audio', {
            method: 'POST',
            body: JSON.stringify({ 
              text: scene.text,
              voiceName: selectedVoice 
            }),
          });
          const resData = await response.json();
          if (resData.error) throw new Error(`Scene ${scene.scene} audio failed: ${resData.error}`);
          sceneAudios.push(resData.audioUrl);
        }

        setStepData(activeStepId, { ...data, audios: sceneAudios });
        setStepStatus(activeStepId, 'SUCCESS');
      } else if (activeStepId === '07_video') {
        // 이 단계는 모든 에셋을 결합하여 가상 렌더링을 시뮬레이션
        await new Promise(r => setTimeout(r, 3000));
        setStepStatus(activeStepId, 'SUCCESS');
      } else {
        await new Promise(r => setTimeout(r, 2000));
        setStepStatus(activeStepId, 'SUCCESS');
      }
    } catch (err) {
      console.error(err);
      setStepStatus(activeStepId, 'ERROR');
      alert('생성 중 오류가 발생했습니다: ' + (err as Error).message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveToDrive = async () => {
    try {
      setIsGenerating(true);
      const projectTitle = workflowData['01_planning']?.title || 'Untitled_Project';
      
      const response = await fetch('/api/drive/save-project', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          projectTitle,
          workflowData,
          stepStatuses 
        }),
      });
      
      const resData = await response.json();
      if (resData.error) throw new Error(resData.error);
      
      alert(`구글 드라이브에 성공적으로 저장되었습니다!\n폴더: ${projectTitle}`);
    } catch (err) {
      console.error(err);
      alert('드라이브 저장 중 오류가 발생했습니다: ' + (err as Error).message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleConfirmScene = (idx: number) => {
    const data = workflowData[activeStepId];
    const newConfirmedIdx = Math.max(data.confirmedIdx || -1, idx);
    setStepData(activeStepId, { ...data, confirmedIdx: newConfirmedIdx });
    
    if (idx < data.scenes.length - 1) {
      setCurrentSceneIdx(idx + 1);
    } else {
      const next = NEXT_STEP_MAP[activeStepId];
      if (next) setTimeout(() => setActiveStepId(next), 1000);
    }
  };

  const manual = STEP_MANUALS[activeStepId] || { user: 'No guide available', tech: 'No technical info' };

  const renderExecuteContent = () => {
    const status = stepStatuses[activeStepId];
    const data = workflowData[activeStepId];

    switch (activeStepId) {
      case '01_planning':
        const planningData = data?.result;
        
        const handleUpdatePlanning = (field: string, value: any) => {
          const newData = { ...planningData, [field]: value };
          setStepData('01_planning', { ...data, result: newData });
        };

        const handleUpdateTableLine = (idx: number, field: string, value: any) => {
          const newScenes = [...planningData.scenes];
          newScenes[idx] = { ...newScenes[idx], [field]: value };
          handleUpdatePlanning('scenes', newScenes);
        };

        return (
          <div className={styles.planningForm}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px', gap: '1rem', marginBottom: '1rem' }}>
              <div className={styles.formGroup}>
                <label>주제 및 스크립트 방향성 (Prompt)</label>
                <textarea 
                  placeholder="예: 최신 AI 기술 동향에 대해 제작해줘." 
                  className={styles.textarea}
                  rows={4}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                />
              </div>
              <div className={styles.formGroup}>
                <label>생성 번수 (Scenes)</label>
                <input 
                  type="number" 
                  min={1} 
                  max={8} 
                  className={styles.planningInput} 
                  value={sceneCount}
                  onChange={(e) => setSceneCount(Math.min(8, parseInt(e.target.value) || 1))}
                />
                <p className={styles.inputHint}>최대 8개 (각 &lt;7초)</p>
              </div>
            </div>
            {/* Uploaded Files Chips */}
            {uploadedFiles.length > 0 && (
              <div className={styles.fileChips}>
                {uploadedFiles.map((file, idx) => (
                  <div key={idx} className={styles.fileChip}>
                    <File size={12} />
                    <span>{file.name}</span>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        if (activeStepId) {
                          setStepFiles(prev => ({
                            ...prev,
                            [activeStepId]: prev[activeStepId].filter((_, i) => i !== idx)
                          }));
                        }
                      }}
                      className={styles.removeFileBtn}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {status === 'SUCCESS' && planningData && (
              <div className={styles.resultBox}>
                <div className={styles.resultHeader}>
                  <CheckCircle size={16} />
                  <h4>제작된 기획안</h4>
                </div>
                <div className={styles.resultContent}>
                  {typeof planningData === 'string' ? (
                    <div style={{ padding: '2rem' }}>{planningData}</div>
                  ) : (
                    <div className={styles.planningCard}>
                      <div className={styles.planningEditorField}>
                        <label>영상 제목</label>
                        <input 
                          type="text" 
                          className={styles.planningInput} 
                          value={planningData.title || ''} 
                          onChange={(e) => handleUpdatePlanning('title', e.target.value)}
                        />
                      </div>
                      
                      <div className={styles.planningEditorField}>
                        <label>핵심 컨셉 및 방향성</label>
                        <textarea 
                          rows={3}
                          className={styles.planningTextarea} 
                          value={planningData.concept || ''} 
                          onChange={(e) => handleUpdatePlanning('concept', e.target.value)}
                        />
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className={styles.planningEditorField}>
                          <label>주 타겟층</label>
                          <input 
                            type="text" 
                            className={styles.planningInput} 
                            value={planningData.target_audience || ''} 
                            onChange={(e) => handleUpdatePlanning('target_audience', e.target.value)}
                          />
                        </div>
                        <div className={styles.planningEditorField}>
                          <label>핵심 메시지</label>
                          <input 
                            type="text" 
                            className={styles.planningInput} 
                            value={planningData.key_messages?.join(', ') || ''} 
                            onChange={(e) => handleUpdatePlanning('key_messages', e.target.value.split(',').map(s => s.trim()))}
                          />
                        </div>
                      </div>

                      <div className={styles.planningEditorField}>
                        <label>자료 분석 내용</label>
                        <textarea 
                          rows={2}
                          className={styles.planningTextarea} 
                          value={planningData.analysis || ''} 
                          onChange={(e) => handleUpdatePlanning('analysis', e.target.value)}
                        />
                      </div>

                      <div className={styles.planningEditorField}>
                        <label>장면별 상세 기획 (Vertical View)</label>
                        <div className={styles.scenePlanningList}>
                          {planningData.scenes?.map((scene: any, idx: number) => (
                            <div key={idx} className={styles.scenePlanningCard}>
                              <div className={styles.cardHeader}>
                                <h5>SCENE {scene.scene_number}</h5>
                                <input 
                                  className={styles.cardTimeInput} 
                                  value={scene.time} 
                                  onChange={(e) => handleUpdateTableLine(idx, 'time', e.target.value)} 
                                  placeholder="시간 (예: 0-7s)"
                                />
                              </div>
                              <div className={styles.cardBody}>
                                <div className={styles.cardRow}>
                                  <div className={styles.cardLabel}>시각 묘사 (Visual)</div>
                                  <div className={styles.cardValue}>
                                    <textarea 
                                      className={styles.tableTextarea} 
                                      rows={2}
                                      value={scene.visual} 
                                      onChange={(e) => handleUpdateTableLine(idx, 'visual', e.target.value)} 
                                    />
                                  </div>
                                </div>
                                <div className={styles.cardRow}>
                                  <div className={styles.cardLabel}>나레이션 (Audio)</div>
                                  <div className={styles.cardValue}>
                                    <textarea 
                                      className={styles.tableTextarea} 
                                      rows={2}
                                      value={scene.audio_script} 
                                      onChange={(e) => handleUpdateTableLine(idx, 'audio_script', e.target.value)} 
                                    />
                                  </div>
                                </div>
                                <div className={styles.cardRow}>
                                  <div className={styles.cardLabel}>제작 팁 (Purpose)</div>
                                  <div className={styles.cardValue}>
                                    <textarea 
                                      className={styles.tableTextarea} 
                                      rows={2}
                                      value={scene.purpose} 
                                      onChange={(e) => handleUpdateTableLine(idx, 'purpose', e.target.value)} 
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                <button 
                  className={styles.approveNextBtn}
                  onClick={() => setActiveStepId('02_script')}
                >
                  위 내용으로 기획안 승인 및 대본 생성 단계로 이동 <ChevronRight size={18} />
                </button>
              </div>
            )}
          </div>
        );

      case '02_script':
        return (
          <div className={styles.scriptWorkflow}>
            {!data?.scenes ? (
              <div className={styles.emptyState}>기획안을 바탕으로 대본을 생성하세요.</div>
            ) : (
              <div className={styles.sceneSequenceGrid}>
                {data.scenes.map((scene: any, idx: number) => (
                  <div key={idx} className={styles.compactSceneCard}>
                    <div className={styles.sceneHeader}>
                      <span className={styles.sceneTag}>Scene {idx + 1}</span>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <span className={styles.charCount}>{scene.text.length}자</span>
                        <button 
                          className={styles.deleteBtn}
                          onClick={() => {
                            const newScenes = data.scenes.filter((_: any, i: number) => i !== idx);
                            setStepData('02_script', { ...data, scenes: newScenes });
                          }}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                    <div className={styles.sceneBody}>
                      <textarea 
                        className={styles.compactTextarea} 
                        rows={2} 
                        value={scene.text} 
                        onChange={(e) => {
                          const newScenes = [...data.scenes];
                          newScenes[idx].text = e.target.value;
                          setStepData('02_script', { ...data, scenes: newScenes });
                        }}
                      />
                      <div className={styles.promptBilingual}>
                        <p className={styles.visualKo}>{scene.visual}</p>
                        <p className={styles.visualEn}>{scene.visual_en}</p>
                      </div>
                    </div>
                  </div>
                ))}
                
                <button 
                  className={styles.addSceneBtn}
                  onClick={() => {
                    const newScenes = [...data.scenes, { scene: data.scenes.length + 1, text: '', visual: '신규 장면 묘사' }];
                    setStepData('02_script', { ...data, scenes: newScenes });
                  }}
                >
                  + 장면 추가하기
                </button>

                <button 
                  className={styles.approveNextBtn} 
                  style={{ marginTop: '2rem' }}
                  onClick={() => setActiveStepId('03_character')}
                >
                  전체 대본 최종 승인 및 캐릭터 생성 단계로 이동 <ChevronRight size={18} />
                </button>
              </div>
            )}
          </div>
        );
      case '03_character':
        const charImageUrl = data?.imageUrl;
        const uploadedImg = uploadedFiles.find(f => f.type?.startsWith('image/'));
        
        return (
          <div className={styles.characterStep}>
            <div className={styles.formGroup}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label>캐릭터 외형 묘사 또는 이미지 업로드</label>
                <span className={styles.optionalBadge}>선택 사항 (Optional)</span>
              </div>
              <p className={styles.inputHint}>캐릭터 이미지를 하단 업로드 버튼으로 업로드하면 AI가 해당 캐릭터를 기반으로 작업을 이어갑니다.</p>
              <textarea 
                className={styles.textarea} 
                rows={4} 
                placeholder="예: 20대 한국인 여성, 긴 생머리, 비즈니스 캐주얼, 미소 짓는 표정"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />
            </div>

            {uploadedImg && !charImageUrl && (
              <div className={styles.infoDraft} style={{ background: '#ecfdf5', color: '#059669', borderColor: '#10b981' }}>
                <Upload size={14} /> 업로드된 이미지가 감지되었습니다. [Generate] 클릭 시 이 이미지를 사용합니다.
              </div>
            )}

            <div className={styles.sheetPreview}>
              {charImageUrl ? (
                <img src={charImageUrl} alt="Character Sheet" className={styles.charSheetImg} />
              ) : (
                <div className={styles.previewPlaceholder}>
                  <span>캐릭터 이미지를 생성하거나 업로드된 이미지를 확인하세요.</span>
                </div>
              )}
            </div>

            <div className={styles.characterActions}>
              <button 
                className={styles.secondaryBtn}
                onClick={() => setActiveStepId('04_images')}
              >
                {charImageUrl ? '이 캐릭터 무시하고 다음 단계로' : '캐릭터 생성 없이 다음 단계로 이동'} <ChevronRight size={18} />
              </button>

              {status === 'SUCCESS' && charImageUrl && (
                <button 
                  className={styles.approveNextBtn}
                  onClick={() => setActiveStepId('04_images')}
                >
                  이 캐릭터 디자인 승인 및 다음 단계로 이동 <ChevronRight size={18} />
                </button>
              )}
            </div>
          </div>
        );
      case '04_images':
        const characterData = workflowData['03_character'];
        const scriptScenes = workflowData['02_script']?.scenes || [];
        const generatedImages = data?.images || [];
        
        // Step 4 reference prioritized: Local Upload > Step 3 Image
        const localCharUpload = uploadedFiles.find(f => f.type?.startsWith('image/'));
        const displayCharRef = localCharUpload 
          ? `data:${localCharUpload.type};base64,${localCharUpload.content}` 
          : characterData?.imageUrl;

        return (
          <div className={styles.imagesWorkflow}>
            <div className={styles.multimodalLayout}>
              {/* Left Side: Character Reference */}
              <div className={styles.charSidebar}>
                <div className={styles.sidebarHeader}>CHARACTER REFERENCE</div>
                <div className={styles.sidebarPreview}>
                  {displayCharRef ? (
                    <img src={displayCharRef} alt="Reference" className={styles.charRefImg} />
                  ) : (
                    <div className={styles.emptyRef}>참조 대기 중...</div>
                  )}
                </div>
                {localCharUpload && (
                  <div className={styles.uploadBadge}>Uploaded ref</div>
                )}
                <p className={styles.sidebarHint}>
                  {localCharUpload 
                    ? '업로드된 이미지를 캐릭터 기준으로 사용합니다.' 
                    : '이 캐릭터를 기반으로 각 장면 이미지가 생성됩니다.'}
                </p>
              </div>

              {/* Right Side: Scenes Image List */}
              <div className={styles.imageMainPanel}>
                <div className={styles.imageSequenceList}>
                  {scriptScenes.map((scene: any, idx: number) => (
                    <div key={idx} className={styles.sceneImageCard}>
                      <div className={styles.sceneImageHeader}>
                        <span className={styles.sceneTag}>Scene {idx + 1}</span>
                      </div>
                      <div className={styles.sceneImageBody}>
                        <div className={styles.imagePlaceholder}>
                          {generatedImages[idx] ? (
                            <img src={generatedImages[idx]} alt={`Scene ${idx+1}`} className={styles.sceneImg} />
                          ) : (
                            <div className={styles.noImage}>이미지 대기 중...</div>
                          )}
                        </div>
                        <div className={styles.promptBilingual}>
                          <p className={styles.visualKo}>{scene.visual}</p>
                          <p className={styles.visualEn}>{scene.visual_en || 'English prompt not available'}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                {status === 'SUCCESS' && generatedImages.length > 0 && (
                  <button 
                    className={styles.approveNextBtn}
                    onClick={() => setActiveStepId('05_motion')}
                  >
                    이미지 전체 승인 및 모션 설정 단계로 이동 <ChevronRight size={18} />
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      case '05_motion':
        const motionList = data?.motions || [];
        const scriptScenesForMotion = workflowData['02_script']?.scenes || [];

        const handleUpdateMotion = (idx: number, field: string, value: any) => {
          const newMotions = [...motionList];
          if (!newMotions[idx]) {
            newMotions[idx] = { scene: idx + 1, motion: 'Static', speed: 0.5 };
          }
          newMotions[idx] = { ...newMotions[idx], [field]: value };
          setStepData('05_motion', { ...data, motions: newMotions });
        };

        return (
          <div className={styles.motionWorkflow}>
            {!data?.motions ? (
              <div className={styles.emptyState}>[Generate] 버튼을 클릭하여 파라미터를 생성하세요.</div>
            ) : (
              <div className={styles.resultBox}>
                <div className={styles.planningTableContainer}>
                  <table className={styles.planningTable}>
                    <thead>
                      <tr>
                        <th style={{ width: '60px' }}>장면</th>
                        <th>상세 묘사 (Visual Context)</th>
                        <th style={{ width: '150px' }}>카메라 무브먼트</th>
                        <th style={{ width: '100px' }}>속도 (Speed)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {scriptScenesForMotion.map((scene: any, idx: number) => {
                        const m = motionList.find((item: any) => item.scene === idx + 1) || { motion: 'Static', speed: 0.5 };
                        return (
                          <tr key={idx}>
                            <td>{idx + 1}</td>
                            <td className={styles.visualCell}>{scene.visual}</td>
                            <td>
                              <select 
                                className={styles.tableInput}
                                value={m.motion}
                                onChange={(e) => handleUpdateMotion(idx, 'motion', e.target.value)}
                              >
                                <option value="Zoom In">Zoom In</option>
                                <option value="Zoom Out">Zoom Out</option>
                                <option value="Pan Left">Pan Left</option>
                                <option value="Pan Right">Pan Right</option>
                                <option value="Tilt Up">Tilt Up</option>
                                <option value="Tilt Down">Tilt Down</option>
                                <option value="Static">Static</option>
                              </select>
                            </td>
                            <td>
                              <input 
                                type="number" 
                                step="0.1" 
                                min="0.1" 
                                max="1.0"
                                className={styles.tableInput}
                                value={m.speed}
                                onChange={(e) => handleUpdateMotion(idx, 'speed', parseFloat(e.target.value))}
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <button 
                  className={styles.approveNextBtn}
                  style={{ marginTop: '2rem' }}
                  onClick={() => setActiveStepId('06_audio')}
                >
                  모션 설정 승인 및 오디오 생성 단계로 이동 <ChevronRight size={18} />
                </button>
              </div>
            )}
          </div>
        );
      case '06_audio':
        const sceneAudios = data?.audios || [];
        const scriptScenesForAudio = workflowData['02_script']?.scenes || [];

        const VOICE_OPTIONS = [
          { id: 'ko-KR-Neural2-A', name: 'Premium 여성 A (Neural2)' },
          { id: 'ko-KR-Neural2-B', name: 'Premium 남성 B (Neural2)' },
          { id: 'ko-KR-Neural2-C', name: 'Premium 여성 C (Neural2)' },
          { id: 'ko-KR-Wavenet-A', name: '고품질 여성 A (Wavenet)' },
          { id: 'ko-KR-Wavenet-B', name: '고품질 남성 B (Wavenet)' }
        ];

        return (
          <div className={styles.audioWorkflow}>
            <div className={styles.formGroup}>
              <label>성우(Voice) 선택</label>
              <select 
                className={styles.textarea}
                value={selectedVoice}
                onChange={(e) => {
                  setSelectedVoice(e.target.value);
                  setStepData('06_audio', { ...data, voiceName: e.target.value });
                }}
              >
                {VOICE_OPTIONS.map(v => (
                  <option key={v.id} value={v.id}>{v.name}</option>
                ))}
              </select>
            </div>

            <div className={styles.planningTableContainer} style={{ marginTop: '1.5rem' }}>
              <table className={styles.planningTable}>
                <thead>
                  <tr>
                    <th style={{ width: '60px' }}>장면</th>
                    <th>나레이션 대본 (Audio Script)</th>
                    <th style={{ width: '120px' }}>상태/미리보기</th>
                  </tr>
                </thead>
                <tbody>
                  {scriptScenesForAudio.map((scene: any, idx: number) => (
                    <tr key={idx}>
                      <td>{idx + 1}</td>
                      <td className={styles.scriptCell}>{scene.text}</td>
                      <td>
                        {sceneAudios[idx] ? (
                          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <span className={styles.statusBadge}>Ready</span>
                             <button 
                               className={styles.audioPreviewBtn}
                               onClick={() => {
                                 try {
                                   const audioData = sceneAudios[idx];
                                   if (!audioData) return;
                                   
                                   // Base64 Data URL -> Blob -> Object URL
                                   const base64Content = audioData.split(',')[1];
                                   const binaryString = window.atob(base64Content);
                                   const bytes = new Uint8Array(binaryString.length);
                                   for (let i = 0; i < binaryString.length; i++) {
                                     bytes[i] = binaryString.charCodeAt(i);
                                   }
                                   
                                   const blob = new Blob([bytes], { type: 'audio/mpeg' });
                                   const url = URL.createObjectURL(blob);
                                   
                                   console.log('Playing audio via Blob URL:', url);
                                   const audio = new Audio(url);
                                   audio.onended = () => URL.revokeObjectURL(url); // 메모리 해제
                                   audio.play().catch(e => {
                                     console.error('Playback error:', e);
                                     alert('오디오 재생 중 오류가 발생했습니다: ' + e.message);
                                   });
                                 } catch (err) {
                                   console.error('Audio processing error:', err);
                                   alert('오디오 처리 중 오류가 발생했습니다.');
                                 }
                               }}
                             >
                              <Play size={16} fill="white" /> <span>나레이션 확인</span>
                            </button>
                          </div>
                        ) : (
                          <span className={styles.pendingBadge}>Pending</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {status === 'SUCCESS' && sceneAudios.length > 0 && (
              <button 
                className={styles.approveNextBtn}
                style={{ marginTop: '2rem' }}
                onClick={() => setActiveStepId('07_video')}
              >
                오디오 전체 승인 및 비디오 렌더링 단계로 이동 <ChevronRight size={18} />
              </button>
            )}
          </div>
        );
      case '07_video':
        const scriptDataForExport = workflowData['02_script'] || {};
        const imagesForExport = workflowData['04_images']?.images || [];
        const audiosForExport = workflowData['06_audio']?.audios || [];

        const handleSaveToDrive = async () => {
          setIsSaving(true);
          try {
            const response = await fetch('/api/export-to-drive', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                script: scriptDataForExport,
                images: imagesForExport,
                audios: audiosForExport,
                title: workflowData['01_planning']?.result?.title || 'AutoShorts_Project'
              }),
            });
            const resData = await response.json();
            if (resData.error) throw new Error(resData.error);
            
            const folderUrl = `https://drive.google.com/drive/folders/${resData.folderId}`;
            setDriveFolderUrl(folderUrl);
            alert(`Google Drive에 저장이 완료되었습니다!\n폴더명: ${resData.folderName}`);
          } catch (err: any) {
            alert(`저장 중 오류가 발생했습니다: ${err.message}`);
          } finally {
            setIsSaving(false);
          }
        };

        const handleDownload = (dataUrl: string, filename: string) => {
          const link = document.createElement('a');
          link.href = dataUrl;
          link.download = filename;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        };

        return (
          <div className={styles.assetHub}>
            <div className={styles.hubHeader}>
              <h3>프로젝트 에셋 허브 (Asset Hub)</h3>
              <p>최종 영상 조립(Google Vids)을 위한 모든 준비가 완료되었습니다.</p>
            </div>

            <div className={styles.hubSection}>
              <label>1. 시각 이미지 에셋 ({imagesForExport.length})</label>
              <div className={styles.imageGrid}>
                {imagesForExport.map((img: string, idx: number) => (
                  <div key={idx} className={styles.imageCard}>
                    <img src={img} alt={`Scene ${idx+1}`} />
                    <span>Scene {idx+1}</span>
                    <button 
                      onClick={() => handleDownload(img, `scene_${idx+1}.png`)} 
                      className={styles.miniDownloadBtn}
                    >
                      Down
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className={styles.hubSection} style={{ marginTop: '2rem' }}>
              <label>2. 오디오 나레이션 에셋 ({audiosForExport.length})</label>
              <div className={styles.audioList}>
                {audiosForExport.map((audio: string, idx: number) => (
                  <div key={idx} className={styles.audioItem}>
                    <span>Scene {idx+1} Narration</span>
                    <audio controls src={audio} className={styles.miniAudio} />
                  </div>
                ))}
              </div>
            </div>

            <div className={styles.exportActions}>
              <button 
                className={styles.primaryBtn} 
                onClick={handleSaveToDrive}
                disabled={isSaving}
              >
                {isSaving ? (
                  <><Loader2 className={styles.spin} size={18} /> Google Drive에 저장 중...</>
                ) : (
                  <><Save size={18} /> 모든 에셋 Google Drive에 저장</>
                )}
              </button>

              {driveFolderUrl && (
                <a 
                  href={driveFolderUrl} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className={styles.driveLinkBtn}
                >
                  <ShieldCheck size={18} /> 구글 드라이브 폴더 열기
                </a>
              )}

              <button 
                className={styles.secondaryBtn}
                onClick={() => setActiveStepId('08_vids')}
              >
                Vids 조립 매뉴얼 확인 <ChevronRight size={18} />
              </button>
            </div>
          </div>
        );
      case '08_vids':
        return (
          <div className={styles.formGroup}>
            <label>Google Vids 조립 가이드</label>
            <div className={styles.vrewGuide}>
              1. 모든 에셋이 Google Drive에 최적화되어 저장되었습니다.<br/>
              2. <strong>vids.google.com</strong>에 접속하여 새 프로젝트를 만드세요.<br/>
              3. 우측 매뉴얼 패널의 가이드를 따라 에셋을 배치하여 숏츠를 완성하세요.<br/>
              <button 
                className={styles.confirmBtn} 
                style={{maxWidth: '250px'}}
                onClick={() => window.open('https://vids.google.com', '_blank')}
              >
                Go to Google Vids
              </button>
            </div>
          </div>
        );
      default:
        return <div className={styles.emptyState}>UI for {activeStepId} is under development.</div>;
    }
  };

  const renderGuideContent = () => (
    <div className={styles.guideWrapper}>
      <section className={styles.manualSection}>
        <div className={styles.sectionHeader}>
          <BookOpen size={18} color="var(--primary)" />
          <h3>사용 설명서 (User Manual)</h3>
        </div>
        <div className={styles.manualBox}>
          {manual.user.split('\n').map((line, i) => <p key={i}>{line}</p>)}
        </div>
      </section>
      <section className={styles.manualSection}>
        <div className={styles.sectionHeader}>
          <ShieldCheck size={18} color="var(--secondary)" />
          <h3>기술 설명서 (Technical Manual)</h3>
        </div>
        <div className={styles.manualBox}>
          {manual.tech.split('\n').map((line, i) => <p key={i} className={styles.techLine}>{line}</p>)}
        </div>
      </section>
    </div>
  );

  return (
    <div className={styles.container}>
      <div className={styles.panel}>
        <div className={styles.header}>
          <div className={styles.titleArea}>
            <span className={styles.stepIndicator}>Step {activeStepId.split('_')[0]}</span>
            <h2>{activeStepId.split('_')[1].toUpperCase()}</h2>
          </div>
        </div>

        <div className={styles.body} key={activeStepId}>
          {renderExecuteContent()}
        </div>

        <div className={styles.footer}>
            <div className={styles.footerLeft}>
              <button 
                className={styles.uploadBtn} 
                onClick={() => fileInputRef.current?.click()}
                title="참고 자료 업로드"
              >
                <Upload size={18} />
                <span>Upload</span>
              </button>
              <input 
                type="file" 
                multiple 
                hidden 
                ref={fileInputRef} 
                onChange={async (e) => {
                  const files = e.target.files;
                  if (files) {
                    const fileEntries = Array.from(files);
                    const newFiles = await Promise.all(fileEntries.map(async (file) => {
                      let content = '';
                      let type = file.type;
                      
                      if (file.type.includes('text') || file.name.endsWith('.md') || file.name.endsWith('.json') || file.name.endsWith('.txt')) {
                        content = await new Promise((resolve) => {
                          const reader = new FileReader();
                          reader.onload = (e) => resolve(e.target?.result as string);
                          reader.readAsText(file);
                        });
                      } else if (file.type === 'application/pdf' || file.type.startsWith('image/')) {
                        // PDF 또는 이미지는 Base64로 인코딩하여 전달
                        content = await new Promise((resolve) => {
                          const reader = new FileReader();
                          reader.onload = (e) => {
                            const result = e.target?.result as string;
                            // data:application/pdf;base64, 부분을 제거하고 순수 base64 데이터만 추출
                            const base64Data = result.split(',')[1];
                            resolve(base64Data);
                          };
                          reader.readAsDataURL(file);
                        });
                      }
                      
                      return { 
                        name: file.name, 
                        size: (file.size / 1024).toFixed(1) + ' KB',
                        type,
                        content 
                      };
                    }));
                    
                    if (activeStepId) {
                      setStepFiles(prev => ({
                        ...prev,
                        [activeStepId]: [...(prev[activeStepId] || []), ...newFiles]
                      }));
                    }
                  }
                }} 
              />
            </div>
            <div className={styles.footerRight}>
              <button className={styles.saveBtn} onClick={handleSaveToDrive}>
                <Save size={16} /> 구글 드라이브 저장
              </button>
              <button className={styles.runBtn} onClick={handleRun} disabled={isGenerating}>
                {isGenerating ? (
                  <><Loader2 size={16} className={styles.spin} /> AI Generating...</>
                ) : (
                  <><Play size={16} /> Generate (Run AI)</>
                )}
              </button>
            </div>
          </div>
      </div>
    </div>
  );
}
