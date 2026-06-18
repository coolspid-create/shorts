'use client';

import React, { useState } from 'react';
import styles from './Header.module.css';
import { Sparkles, Settings, User } from 'lucide-react';
import SettingsModal from '../SettingsModal/SettingsModal';

export default function Header() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  return (
    <>
      <header className={styles.header}>
        <div className={styles.logo}>
          <Sparkles className={styles.logoIcon} size={24} />
          <span>AutoShorts Studio</span>
        </div>
        <div className={styles.actions}>
          <button 
            className={styles.iconBtn} 
            title="Settings"
            onClick={() => setIsSettingsOpen(true)}
          >
            <Settings size={20} />
          </button>
          <button className={styles.iconBtn} title="Account">
            <User size={20} />
          </button>
        </div>
      </header>

      {isSettingsOpen && (
        <SettingsModal onClose={() => setIsSettingsOpen(false)} />
      )}
    </>
  );
}
