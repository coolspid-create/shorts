'use client';

import React, { useState } from 'react';
import styles from './WorkflowGraph.module.css';
import NodeCard from './NodeCard';
import StepModal from './StepModal';
import { 
  FileText, Edit3, UserPlus, Image as ImageIcon, 
  Video, Mic, PlaySquare, Film 
} from 'lucide-react';
import { useStore } from '@/lib/store';

const WORKFLOW_STEPS = [
  { id: '01_planning', title: '01. Planning', desc: 'YouTube Shorts 기획안', icon: FileText },
  { id: '02_script', title: '02. Script', desc: '장면별 대본 구성', icon: Edit3 },
  { id: '03_character', title: '03. Character', desc: '대표 캐릭터 생성', icon: UserPlus },
  { id: '04_images', title: '04. Images', desc: '씬별 이미지 제작', icon: ImageIcon },
  { id: '05_motion', title: '05. Motion', desc: '영상 카메라 워킹', icon: Video },
  { id: '06_audio', title: '06. TTS', desc: 'AI 음성 생성', icon: Mic },
  { id: '07_video', title: '07. Video', desc: '클립 비디오 렌더링', icon: PlaySquare },
  { id: '08_vrew', title: '08. Vrew Edit', desc: '최종 자막 및 컷편집', icon: Film },
];

export default function WorkflowGraph() {
  const { stepStatuses, activeStepId, setActiveStepId } = useStore();
  const [startTab, setStartTab] = useState<'execute' | 'guide'>('execute');

  const openStep = (id: string, tab: 'execute' | 'guide' = 'execute') => {
    setStartTab(tab);
    setActiveStepId(id);
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>Workflow Execution</h2>
        <p>전체 공정을 한 눈에 파악하고 제어합니다.</p>
      </div>

      <div className={styles.graph}>
        {WORKFLOW_STEPS.map((step, index) => {
          const status = stepStatuses[step.id] || 'IDLE';
          return (
            <React.Fragment key={step.id}>
              <NodeCard 
                step={step}
                status={status}
                onClick={() => openStep(step.id, 'execute')}
                onInfoClick={() => openStep(step.id, 'guide')}
              />
              {index < WORKFLOW_STEPS.length - 1 && (
                <div className={`${styles.connector} ${status === 'SUCCESS' ? styles.activeConnector : ''}`} />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {activeStepId && (
        <StepModal 
          stepId={activeStepId} 
          onClose={() => setActiveStepId(null)} 
          initialTab={startTab}
        />
      )}
    </div>
  );
}
