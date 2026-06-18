import React, { useState, useRef } from 'react';
import styles from './StepModal.module.css';
import { X, Play, Save, BookOpen, Settings, ShieldCheck, Upload, File, Trash2, Loader2, CheckCircle } from 'lucide-react';
import { useStore } from '@/lib/store';
import { STEP_MANUALS } from '@/lib/manuals';
import { generatePlanning, generateScript } from '@/lib/gemini';

const NEXT_STEP_MAP: Record<string, string> = {
  '01_planning': '02_script',
  '02_script': '03_character',
  '03_character': '04_images',
  '04_images': '05_motion',
  '05_motion': '06_audio',
  '06_audio': '07_video',
  '07_video': '08_vrew',
};

interface StepModalProps {
  stepId: string;
  onClose: () => void;
  initialTab?: 'execute' | 'guide';
}

export default function StepModal({ stepId, onClose, initialTab = 'execute' }: StepModalProps) {
  const { geminiApiKey, setStepStatus, setStepData, workflowData, stepStatuses, setActiveStepId } = useStore();
  const [activeTab, setActiveTab] = useState<'execute' | 'guide'>(initialTab);
  const [uploadedFiles, setUploadedFiles] = useState<{name: string, size: string}[]>([]);
  const [prompt, setPrompt] = useState(workflowData[stepId]?.prompt || '');
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentSceneIdx, setCurrentSceneIdx] = useState(0); // For individual confirmation flow
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleRun = async () => {
    if (!geminiApiKey) {
      alert('API Key가 필요합니다. 설정 메뉴에서 입력해주세요.');
      return;
    }

    setIsGenerating(true);
    setStepStatus(stepId, 'RUNNING');

    try {
      if (stepId === '01_planning') {
        const result = await generatePlanning(geminiApiKey, prompt, uploadedFiles);
        setStepData(stepId, { prompt, result, files: uploadedFiles });
        setStepStatus(stepId, 'SUCCESS');
        
        // Auto transition to script after 1.5s
        setTimeout(() => {
          setActiveStepId('02_script');
        }, 1500);

      } else if (stepId === '02_script') {
        const planningResult = workflowData['01_planning']?.result;
        if (!planningResult) {
          throw new Error('기획안이 먼저 생성되어야 합니다.');
        }
        const scenes = await generateScript(geminiApiKey, planningResult);
        setStepData(stepId, { scenes, confirmedIdx: -1 });
        setStepStatus(stepId, 'SUCCESS');
        setCurrentSceneIdx(0);
      } else {
        // Mock success for other steps for now
        await new Promise(r => setTimeout(r, 2000));
        setStepStatus(stepId, 'SUCCESS');
        
        const next = NEXT_STEP_MAP[stepId];
        if (next) {
          setTimeout(() => setActiveStepId(next), 1500);
        }
      }
    } catch (err) {
      console.error(err);
      setStepStatus(stepId, 'ERROR');
      alert('생성 중 오류가 발생했습니다: ' + (err as Error).message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleConfirmScene = (idx: number) => {
    const data = workflowData[stepId];
    const newConfirmedIdx = Math.max(data.confirmedIdx || -1, idx);
    setStepData(stepId, { ...data, confirmedIdx: newConfirmedIdx });
    
    if (idx < data.scenes.length - 1) {
      setCurrentSceneIdx(idx + 1);
    } else {
      // All scenes confirmed
      const next = NEXT_STEP_MAP[stepId];
      if (next) {
        setTimeout(() => setActiveStepId(next), 1000);
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const newFiles = Array.from(files).map(f => ({
        name: f.name,
        size: (f.size / 1024).toFixed(1) + ' KB'
      }));
      setUploadedFiles(prev => [...prev, ...newFiles]);
    }
  };

  const manual = STEP_MANUALS[stepId] || { user: 'No guide available', tech: 'No technical info' };

  const renderExecuteContent = () => {
    const status = stepStatuses[stepId];
    const data = workflowData[stepId];

    switch (stepId) {
      case '01_planning':
        return (
          <div className={styles.planningForm}>
            <div className={styles.infoDraft}>
              <Settings size={14} /> 60초 분량 (총 8~9장면) 기획 강제 설정됨
            </div>
            <div className={styles.formGroup}>
              <label>주제 및 스크립트 방향성 (Prompt)</label>
              <textarea 
                placeholder="예: 최신 AI 기술 동향에 대해 제작해줘." 
                className={styles.textarea}
                rows={5}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />
            </div>
            {/* ... rest of planning UI ... */}
            <div className={styles.formGroup}>
              <label>참고 자료 업로드 (PDF, Text, Image)</label>
              <div 
                className={styles.uploadZone}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={24} className={styles.uploadIcon} />
                <p>파일을 클릭하거나 드래그하여 업로드하세요 (Optional)</p>
                <input 
                  type="file" 
                  multiple 
                  hidden 
                  ref={fileInputRef} 
                  onChange={handleFileUpload}
                />
              </div>

              {uploadedFiles.length > 0 && (
                <div className={styles.fileList}>
                  {uploadedFiles.map((file, i) => (
                    <div key={i} className={styles.fileItem}>
                      <div className={styles.fileInfo}>
                        <File size={16} />
                        <span>{file.name} ({file.size})</span>
                      </div>
                      <button 
                        className={styles.removeFileBtn}
                        onClick={(e) => {
                          e.stopPropagation();
                          setUploadedFiles(prev => prev.filter((_, idx) => idx !== i));
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {status === 'SUCCESS' && data?.result && (
              <div className={styles.resultBox}>
                <div className={styles.resultHeader}>
                  <CheckCircle size={16} color="var(--success)" />
                  <h4>제작된 기획안 (다음 단계로 자동 이동합니다...)</h4>
                </div>
                <div className={styles.resultContent}>
                  {data.result}
                </div>
              </div>
            )}
          </div>
        );
      case '02_script':
        return (
          <div className={styles.scriptWorkflow}>
            <div className={styles.infoDraft}>
              <Settings size={14} /> 한 컷당 7초 / 글자 수 20~25자 이내 유지됨
            </div>
            {!data?.scenes ? (
              <div className={styles.emptyState}>
                <p>기획안을 바탕으로 대본을 생성하세요.</p>
              </div>
            ) : (
              <div className={styles.sceneSequence}>
                {data.scenes.map((scene: any, idx: number) => {
                  const isConfirmed = data.confirmedIdx >= idx;
                  const isActive = currentSceneIdx === idx;
                  
                  if (!isActive && !isConfirmed) return null;

                  return (
                    <div key={idx} className={`${styles.sceneCard} ${isConfirmed ? styles.confirmed : styles.activeScene}`}>
                      <div className={styles.sceneHeader}>
                        <span className={styles.sceneTag}>Scene {scene.scene}</span>
                        {isConfirmed && <CheckCircle size={14} color="var(--success)" />}
                        <span className={styles.charCount}>({scene.text.length}자)</span>
                      </div>
                      <div className={styles.sceneBody}>
                        <div className={styles.textLabel}>나레이션</div>
                        <textarea 
                          className={styles.textarea} 
                          rows={2} 
                          value={scene.text}
                          readOnly={isConfirmed}
                        />
                        <div className={styles.textLabel}>시각 효과</div>
                        <p className={styles.visualDesc}>{scene.visual}</p>
                      </div>
                      {!isConfirmed && (
                        <button 
                          className={styles.confirmBtn}
                          onClick={() => handleConfirmScene(idx)}
                        >
                          확인 및 다음 장면
                        </button>
                      )}
                    </div>
                  );
                })}
                {data.confirmedIdx === data.scenes.length - 1 && (
                  <div className={styles.successMessage}>
                    <CheckCircle size={20} />
                    <p>모든 장면이 확인되었습니다. 캐릭터 생성 단계로 이동합니다.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      case '03_character':
        return (
          <div className={styles.formGroup}>
            <label>캐릭터 외형 프롬프트</label>
            <textarea className={styles.textarea} rows={4} placeholder="예: 20대 한국인 여성, 긴 생머리, 비즈니스 캐주얼..." />
            <div className={styles.previewGrid}>
              <div className={styles.previewBox}>Front</div>
              <div className={styles.previewBox}>Back</div>
              <div className={styles.previewBox}>Left</div>
              <div className={styles.previewBox}>Right</div>
            </div>
          </div>
        );
      case '04_images':
        return (
          <div className={styles.formGroup}>
            <label>씬별 이미지 (9:16 비율)</label>
            <div className={styles.imageGallery}>
              <div className={styles.imageCard}>Scene 1 <img></img></div>
              <div className={styles.imageCard}>Scene 2 <img></img></div>
            </div>
          </div>
        );
      case '05_motion':
        return (
          <div className={styles.formGroup}>
            <label>카메라 모션 파라미터 제어</label>
            <select className={styles.textarea}>
              <option>Zoom In</option>
              <option>Zoom Out</option>
              <option>Pan Left</option>
              <option>Pan Right</option>
            </select>
          </div>
        );
      case '06_audio':
        return (
          <div className={styles.formGroup}>
            <label>Google TTS 성우 선택 및 오디오 생성</label>
            <div className={styles.audioPlayer}>
              <button>▶ Play Preview Audio</button>
            </div>
          </div>
        );
      case '07_video':
        return (
          <div className={styles.formGroup}>
            <label>비디오 렌더링</label>
            <div className={styles.videoPlayer}>
              <div className={styles.videoPlaceholder}>Video Render Preview Workspace</div>
            </div>
          </div>
        );
      case '08_vrew':
        return (
          <div className={styles.formGroup}>
            <label>Vrew 연동 및 최종 다운로드</label>
            <div className={styles.vrewGuide}>
              1. 모든 에셋이 Google Drive에 저장되었습니다.<br/>
              2. Vrew 프리셋 파일(.vrew)을 다운로드하세요.<br/>
              <button className={styles.addSceneBtn}>Download .vrew</button>
            </div>
          </div>
        );
      default:
        return <div className={styles.emptyState}>UI for {stepId} is under development.</div>;
    }
  };

  const renderGuideContent = () => (
    <div className={styles.guideWrapper}>
      <section className={styles.manualSection}>
        <div className={styles.sectionHeader}>
          <BookOpen size={18} className={styles.guideIcon} />
          <h3>사용 설명서 (User Manual)</h3>
        </div>
        <div className={styles.manualBox}>
          {manual.user.split('\n').map((line, i) => <p key={i}>{line}</p>)}
        </div>
      </section>

      <section className={styles.manualSection}>
        <div className={styles.sectionHeader}>
          <ShieldCheck size={18} className={styles.techIcon} />
          <h3>기술 설명서 (Technical Manual)</h3>
        </div>
        <div className={styles.manualBox}>
          {manual.tech.split('\n').map((line, i) => <p key={i} className={styles.techLine}>{line}</p>)}
        </div>
      </section>
    </div>
  );

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <div className={styles.titleInfo}>
            <h2>{stepId.replace('_', ' ').toUpperCase()}</h2>
            <div className={styles.tabs}>
              <button 
                className={`${styles.tab} ${activeTab === 'execute' ? styles.activeTab : ''}`}
                onClick={() => setActiveTab('execute')}
              >
                <Settings size={14} /> 제어 및 생성
              </button>
              <button 
                className={`${styles.tab} ${activeTab === 'guide' ? styles.activeTab : ''}`}
                onClick={() => setActiveTab('guide')}
              >
                <BookOpen size={14} /> 도움말 및 명세
              </button>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onClose}><X size={20}/></button>
        </div>
        
        <div className={styles.body}>
          {activeTab === 'execute' ? renderExecuteContent() : renderGuideContent()}
        </div>
        
        {activeTab === 'execute' && (
          <div className={styles.footer}>
            <button className={styles.saveBtn} disabled={isGenerating}>
              <Save size={16}/> Save Draft
            </button>
            <button 
              className={styles.runBtn} 
              onClick={handleRun} 
              disabled={isGenerating}
            >
              {isGenerating ? (
                <>
                  <Loader2 size={16} className={styles.spin} /> 
                  <span>AI Generating...</span>
                </>
              ) : (
                <>
                  <Play size={16}/> 
                  <span>Generate (Run AI)</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
