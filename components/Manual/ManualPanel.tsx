'use client';

import React from 'react';
import styles from './ManualPanel.module.css';
import { BookOpen, ShieldCheck, HelpCircle, ChevronRight, Play } from 'lucide-react';
import { useStore } from '@/lib/store';
import { STEP_MANUALS } from '@/lib/manuals';

const NEXT_STEP_MAP: Record<string, string> = {
  '01_planning': '02_script',
  '02_script': '03_character',
  '03_character': '04_images',
  '04_images': '05_motion',
  '05_motion': '06_audio',
  '06_audio': '07_video',
  '07_video': '08_vids',
};

export default function ManualPanel() {
  const { activeStepId, setActiveStepId } = useStore();
  
  const manual = activeStepId ? STEP_MANUALS[activeStepId] : null;
  const nextStep = activeStepId ? NEXT_STEP_MAP[activeStepId] : null;

  if (!activeStepId || !manual) {
    return (
      <div className={styles.container}>
        <div className={styles.emptyState}>
          <HelpCircle size={48} />
          <h3>Help & Manual</h3>
          <p>왼쪽에서 단계를 선택하면 가이드가 표시됩니다.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.titleInfo}>
          <BookOpen size={20} className={styles.headerIcon} />
          <h3>Step Helper</h3>
        </div>
        <span className={styles.stepTag}>Step {activeStepId.split('_')[0]}</span>
      </div>

      <div className={styles.content}>
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <HelpCircle size={16} color="var(--primary)" />
            <h4>사용 설명서 (User Guide)</h4>
          </div>
          <div className={styles.manualBox}>
            {manual.user.split('\n').map((line, i) => <p key={i}>{line}</p>)}
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <BookOpen size={16} color="#fbbf24" />
            <h4>워크플로우 가이드 (Step Guide)</h4>
          </div>
          <div className={styles.guideList}>
            {manual.guide.map((item, i) => (
              <div key={i} className={styles.guideItem}>
                <ChevronRight size={14} className={styles.guideIcon} />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <ShieldCheck size={16} color="var(--secondary)" />
            <h4>기술 설명서 (Technical)</h4>
          </div>
          <div className={styles.manualBox}>
            {manual.tech.split('\n').map((line, i) => <p key={i} className={styles.techLine}>{line}</p>)}
          </div>
        </section>
      </div>

      <div className={styles.footer}>
        {nextStep ? (
          <button 
            className={styles.nextBtn}
            onClick={() => setActiveStepId(nextStep)}
          >
            <span>다음 단계 가이드 보기</span>
            <Play size={14} />
          </button>
        ) : (
          <div className={styles.completeMsg}>
            <ShieldCheck size={16} />
            모든 공정이 완료되었습니다!
          </div>
        )}
      </div>
    </div>
  );
}
