// ======================================
// =========Code ส่วนของ Import & Timer Presets ===============
// ======================================
import React, { useState, useEffect } from 'react';
import { RotateCcw } from 'lucide-react';
import { useDashboard } from '../../../context/DashboardContext';
import styles from './PomodoroWidget.module.css';

type PomoPreset = 'focus' | 'break';

// ======================================
// =========Code ส่วนของ PomodoroWidget Component ===============
// ======================================
export const PomodoroWidget: React.FC = () => {
  const { triggerFocusAutomation, showToast } = useDashboard();

  const [preset, setPreset] = useState<PomoPreset>('focus');
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [autoEnabled, setAutoEnabled] = useState<boolean>(true);
  const [sessionsCount, setSessionsCount] = useState<number>(0);

  const selectPreset = (next: PomoPreset) => {
    setPreset(next);
    setIsRunning(false);
    setSecondsLeft(next === 'focus' ? 25 * 60 : 5 * 60);
  };

  const handleToggleStart = () => {
    const nextRun = !isRunning;
    setIsRunning(nextRun);
    if (nextRun && preset === 'focus' && autoEnabled) {
      triggerFocusAutomation();
    }
  };

  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;

        setIsRunning(false);
        if (preset === 'focus') {
          setSessionsCount((c) => c + 1);
          showToast('Focus complete! Time for a 5m break.');
          setPreset('break');
          return 5 * 60;
        } else {
          showToast('Break finished! Ready to focus.');
          setPreset('focus');
          return 25 * 60;
        }
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRunning, preset, showToast]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formattedTime = `${mins < 10 ? '0' : ''}${mins}:${
    secs < 10 ? '0' : ''
  }${secs}`;

  // ======================================
  // =========Code ส่วนของ Render UI (JSX) ===============
  // ======================================
  return (
    <div className={styles.wrapper}>
      <div className={styles.presetRow}>
        <span className={styles.sessionLabel}>
          {preset === 'focus' ? 'deep work session' : 'short coffee break'}
        </span>
        <div className={styles.presetTabs}>
          <button
            type="button"
            onClick={() => selectPreset('focus')}
            className={`${styles.presetBtn} ${
              preset === 'focus' ? styles.presetFocusActive : ''
            }`}
          >
            25m
          </button>
          <button
            type="button"
            onClick={() => selectPreset('break')}
            className={`${styles.presetBtn} ${
              preset === 'break' ? styles.presetBreakActive : ''
            }`}
          >
            5m
          </button>
        </div>
      </div>

      <div className={styles.mainTimerRow}>
        <div className={styles.timerDigits}>{formattedTime}</div>
        <div className={styles.timerControls}>
          <button
            type="button"
            onClick={handleToggleStart}
            className={styles.startBtn}
          >
            {isRunning ? 'pause' : 'start'}
          </button>
          <button
            type="button"
            onClick={() => selectPreset(preset)}
            className={styles.resetIconBtn}
            title="Reset timer"
          >
            <RotateCcw size={15} />
          </button>
        </div>
      </div>

      <div className={styles.footerBar}>
        <button
          type="button"
          onClick={() => setAutoEnabled((prev) => !prev)}
          className={`${styles.autoToggle} ${
            autoEnabled ? styles.autoOn : styles.autoOff
          }`}
        >
          {autoEnabled ? 'auto: ac 24° + lofi' : 'auto: manual'}
        </button>
        <span>{sessionsCount} sessions</span>
      </div>
    </div>
  );
};
