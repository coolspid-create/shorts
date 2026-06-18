'use client';

import React from 'react';
import styles from './NodeCard.module.css';
import { StepStatus } from '@/lib/store';
import { CheckCircle2, Circle, AlertCircle, Loader2, Info } from 'lucide-react';

interface NodeCardProps {
  step: {
    id: string;
    title: string;
    desc: string;
    icon: React.ElementType;
  };
  status: StepStatus;
  onClick?: () => void;
  onInfoClick?: (e: React.MouseEvent) => void;
}

export default function NodeCard({ step, status, onClick, onInfoClick }: NodeCardProps) {
  const Icon = step.icon;

  const renderStatusIcon = () => {
    switch (status) {
      case 'SUCCESS':
        return <CheckCircle2 className={styles.statusSuccess} size={20} />;
      case 'RUNNING':
        return <Loader2 className={`${styles.statusRunning} ${styles.spin}`} size={20} />;
      case 'ERROR':
      case 'WAITING_USER':
        return <AlertCircle className={styles.statusWarning} size={20} />;
      case 'IDLE':
      default:
        return <Circle className={styles.statusIdle} size={20} />;
    }
  };

  return (
    <div 
      className={`${styles.card} ${styles[status.toLowerCase()]} ${status === 'RUNNING' ? styles.pulse : ''}`}
      onClick={onClick}
    >
      <div className={styles.cardHeader}>
        <div className={styles.iconWrapper}>
          <Icon size={24} />
        </div>
        <button 
          className={styles.infoBtn} 
          onClick={(e) => {
            e.stopPropagation();
            onInfoClick?.(e);
          }}
          title="기술 및 사용설명서 보기"
        >
          <Info size={16} />
        </button>
      </div>
      <div className={styles.info}>
        <div className={styles.titleRow}>
          <h3>{step.title}</h3>
          {renderStatusIcon()}
        </div>
        <p>{step.desc}</p>
      </div>
    </div>
  );
}
