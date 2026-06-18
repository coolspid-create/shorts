'use client';

import React from 'react';
import styles from './WorkflowSidebar.module.css';
import { 
  FileText, Edit3, UserPlus, Image as ImageIcon, 
  Video, Mic, PlaySquare, Film, CheckCircle, Circle
} from 'lucide-react';
import { useStore } from '@/lib/store';

const WORKFLOW_STEPS = [
  { id: '01_planning', title: 'Planning', icon: FileText },
  { id: '02_script', title: 'Script', icon: Edit3 },
  { id: '03_character', title: 'Character', icon: UserPlus },
  { id: '04_images', title: 'Images', icon: ImageIcon },
  { id: '05_motion', title: 'Motion', icon: Video },
  { id: '06_audio', title: 'TTS', icon: Mic },
  { id: '07_video', title: 'Video', icon: PlaySquare },
  { id: '08_vids', title: 'Google Vids', icon: Film },
];

export default function WorkflowSidebar() {
  const { stepStatuses, activeStepId, setActiveStepId } = useStore();

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3>Workflow</h3>
        <span className={styles.badge}>60s Optimized</span>
      </div>
      
      <div className={styles.steps}>
        {WORKFLOW_STEPS.map((step, idx) => {
          const status = stepStatuses[step.id];
          const isActive = activeStepId === step.id;
          const isSuccess = status === 'SUCCESS';
          
          return (
            <button 
              key={step.id} 
              className={`${styles.stepItem} ${isActive ? styles.active : ''} ${isSuccess ? styles.completed : ''}`}
              onClick={() => setActiveStepId(step.id)}
            >
              <div className={styles.statusIcon}>
                {isSuccess ? <CheckCircle size={16} className={styles.successColor} /> : <Circle size={16} />}
              </div>
              <div className={styles.iconWrapper}>
                <step.icon size={18} />
              </div>
              <div className={styles.label}>
                <span className={styles.index}>Step {idx + 1}</span>
                <span className={styles.title}>{step.title}</span>
              </div>
            </button>
          );
        })}
      </div>

      <div className={styles.footer}>
        <div className={styles.progressLabel}>
          <span>Overall Progress</span>
          <span>{Math.round((Object.values(stepStatuses).filter(s => s === 'SUCCESS').length / 8) * 100)}%</span>
        </div>
        <div className={styles.progressBar}>
          <div 
            className={styles.progressFill} 
            style={{ width: `${(Object.values(stepStatuses).filter(s => s === 'SUCCESS').length / 8) * 100}%` }} 
          />
        </div>
      </div>
    </div>
  );
}
