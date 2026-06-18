'use client';

import React, { useState } from 'react';
import { useStore } from '@/lib/store';
import styles from './SettingsModal.module.css';
import { X, Key, Save } from 'lucide-react';

export default function SettingsModal({ onClose }: { onClose: () => void }) {
  const { geminiApiKey, googleDriveClientId, flowApiKey, setApiKey } = useStore();
  
  const [localGemini, setLocalGemini] = useState(geminiApiKey);
  const [localDrive, setLocalDrive] = useState(googleDriveClientId);
  const [localFlow, setLocalFlow] = useState(flowApiKey);

  const handleSave = () => {
    setApiKey('geminiApiKey', localGemini);
    setApiKey('googleDriveClientId', localDrive);
    setApiKey('flowApiKey', localFlow);
    onClose();
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <div className={styles.title}>
            <Key size={20} />
            <h2>API Settings</h2>
          </div>
          <button className={styles.closeBtn} onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        
        <div className={styles.body}>
          <p className={styles.desc}>
            Enter your personal API keys to use the AutoShorts system. These are stored locally in your browser.
          </p>
          
          <div className={styles.field}>
            <label>Gemini API Key (also used for Vertex TTS)</label>
            <input 
              type="password" 
              value={localGemini} 
              onChange={(e) => setLocalGemini(e.target.value)} 
              placeholder="AIzaSy..." 
            />
          </div>

          <div className={styles.field}>
            <label>Google Drive Client ID (OAuth)</label>
            <input 
              type="text" 
              value={localDrive} 
              onChange={(e) => setLocalDrive(e.target.value)} 
              placeholder="...apps.googleusercontent.com" 
            />
          </div>

          <div className={styles.field}>
            <label>Flow API Key (Image & Video Gen)</label>
            <input 
              type="password" 
              value={localFlow} 
              onChange={(e) => setLocalFlow(e.target.value)} 
              placeholder="Your Flow API Key" 
            />
          </div>
        </div>

        <div className={styles.footer}>
          <button className={styles.cancelBtn} onClick={onClose}>Cancel</button>
          <button className={styles.saveBtn} onClick={handleSave}>
            <Save size={16} /> Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}
