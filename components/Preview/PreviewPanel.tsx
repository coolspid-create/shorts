'use client';

import React from 'react';
import styles from './PreviewPanel.module.css';
import { Play, Download, Settings2, Image as ImageIcon, MessageSquare } from 'lucide-react';
import { useStore } from '@/lib/store';

export default function PreviewPanel() {
  const { stepStatuses } = useStore();
  
  // Just a mockup state to show how preview looks.
  // Real implementation will pull data from useStore depending on active node.
  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3>Live Preview</h3>
        <button className={styles.iconBtn}><Settings2 size={18} /></button>
      </div>

      <div className={styles.content}>
        <div className={styles.placeholder}>
          <div className={styles.placeholderIcon}>
            <ImageIcon size={48} />
          </div>
          <p>노드를 클릭하면 해당 단계의 산출물이 표시됩니다.</p>
        </div>
        
        {/* Mock for how content might look when active */}
        {/* <div className={styles.assetView}>
          <img src="/mock-image.jpg" alt="Preview asset" className={styles.previewImage} />
          <div className={styles.assetMeta}>
            <span>scene_01_generated.png</span>
            <button className={styles.downloadBtn}><Download size={14}/> Download</button>
          </div>
        </div> */}
      </div>

      <div className={styles.footer}>
        <div className={styles.aiVerification}>
          <MessageSquare size={16} className={styles.aiIcon} />
          <div className={styles.aiText}>
            <strong>AI Verification</strong>
            <span>대기 중...</span>
          </div>
        </div>
        <button className={styles.actionBtn}>
          <Play size={16} /> 
          <span>Run Next Step</span>
        </button>
      </div>
    </div>
  );
}
