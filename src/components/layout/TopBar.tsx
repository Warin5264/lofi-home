// ======================================
// =========Code ส่วนของ Import & Props Interface (ไฟล์: src/components/layout/TopBar.tsx) ===============
// ======================================
import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  CloudRain,
  Moon,
  LayoutGrid,
  RotateCcw,
  Database,
  SlidersHorizontal,
} from 'lucide-react';
import type { SceneMode } from '../../types/dashboard.types';
import styles from './TopBar.module.css';

interface TopBarProps {
  activeScene: SceneMode;
  isArrangeMode: boolean;
  isCloudSynced: boolean;
  onSelectScene: (scene: SceneMode) => void;
  onToggleArrange: () => void;
  onResetLayout: () => void;
  onOpenSettings: () => void;
}

// ======================================
// =========Code ส่วนของ State & Live Clock Effect ===============
// ======================================
export const TopBar: React.FC<TopBarProps> = ({
  activeScene,
  isArrangeMode,
  isCloudSynced,
  onSelectScene,
  onToggleArrange,
  onResetLayout,
  onOpenSettings,
}) => {
  const [clockString, setClockString] = useState<string>('');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClockString(
        now.toLocaleTimeString('th-TH', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        })
      );
    };
    updateClock();
    const timer = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // ======================================
  // =========Code ส่วนของ Render UI (JSX) ===============
  // ======================================
  return (
    <header className={styles.topBar}>
      <div className={styles.brandGroup}>
        <span className={styles.brandDot} />
        <h1 className={styles.brandTitle}>~/lofi.home</h1>
        <span
          className={`${styles.syncBadge} ${
            isCloudSynced ? styles.syncOnline : styles.syncLocal
          }`}
        >
          <Database size={12} />
          {isCloudSynced ? 'supabase.live' : 'local.storage'}
        </span>
      </div>

      <div className={styles.controlsGroup}>
        <div className={styles.sceneGroup}>
          <button
            type="button"
            onClick={() => onSelectScene('focus')}
            className={`${styles.sceneBtn} ${
              activeScene === 'focus' ? styles.sceneBtnActive : ''
            }`}
          >
            <Sparkles size={13} />
            focus
          </button>
          <button
            type="button"
            onClick={() => onSelectScene('rainy')}
            className={`${styles.sceneBtn} ${
              activeScene === 'rainy' ? styles.sceneBtnActive : ''
            }`}
          >
            <CloudRain size={13} />
            rainy
          </button>
          <button
            type="button"
            onClick={() => onSelectScene('sleep')}
            className={`${styles.sceneBtn} ${
              activeScene === 'sleep' ? styles.sceneBtnActive : ''
            }`}
          >
            <Moon size={13} />
            sleep
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenSettings}
          className={styles.actionBtn}
          title="ตั้งค่าพิกัดอากาศและเชื่อมแอร์ TCL"
        >
          <SlidersHorizontal size={14} />
          Bridge
        </button>

        <button
          type="button"
          onClick={onToggleArrange}
          className={`${styles.actionBtn} ${
            isArrangeMode ? styles.actionBtnActive : ''
          }`}
        >
          <LayoutGrid size={14} />
          {isArrangeMode ? 'Done' : 'Arrange'}
        </button>

        {isArrangeMode && (
          <button
            type="button"
            onClick={onResetLayout}
            className={styles.resetBtn}
            title="รีเซ็ตลำดับและการแสดงผลเริ่มต้น"
          >
            <RotateCcw size={14} />
            Reset
          </button>
        )}

        <div className={styles.clockBox}>{clockString}</div>
      </div>
    </header>
  );
};
