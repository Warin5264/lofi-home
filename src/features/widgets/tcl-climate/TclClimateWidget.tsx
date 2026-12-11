// ======================================
// =========Code ส่วนของ Import & Mode Constants (ไฟล์: src/features/widgets/tcl-climate/TclClimateWidget.tsx) ===============
// ======================================
import React from 'react';
import { Minus, Plus, Power } from 'lucide-react';
import type { TclAcMode } from '../../../types/dashboard.types';
import { useDashboard } from '../../../context/DashboardContext';
import styles from './TclClimateWidget.module.css';

const AC_MODES: TclAcMode[] = ['cool', 'dry', 'fan', 'eco'];

// ======================================
// =========Code ส่วนของ TclClimateWidget Component ===============
// ======================================
export const TclClimateWidget: React.FC = () => {
  const {
    tclClimate,
    isHaLive,
    toggleTclPower,
    changeTclTemp,
    setTclMode,
    cycleTclFanSpeed,
    toggleTclSleepCurve,
  } = useDashboard();

  const sensorText =
    typeof tclClimate.roomTemp === 'number'
      ? `${isHaLive ? 'ha live' : 'room sensor'} • ${tclClimate.roomTemp.toFixed(1)}°C`
      : `${isHaLive ? 'ha connected' : 'demo sensor'} • 26.2°C`;

  return (
    <div className={styles.wrapper}>
      <div className={styles.statusRow}>
        <span className={styles.sensorLabel}>{sensorText}</span>
        <button
          type="button"
          onClick={toggleTclPower}
          className={`${styles.powerBtn} ${
            tclClimate.isOn ? styles.powerOn : styles.powerOff
          }`}
        >
          <Power size={11} />
          {tclClimate.isOn ? 'on' : 'off'}
        </button>
      </div>

      <div
        className={`${styles.controlsBody} ${
          !tclClimate.isOn ? styles.controlsDisabled : ''
        }`}
      >
        <div className={styles.dialBox}>
          <div>
            <div className={styles.targetHint}>target temperature</div>
            <div className={styles.tempDisplay}>{tclClimate.temp}°C</div>
          </div>
          <div className={styles.stepBtns}>
            <button
              type="button"
              onClick={() => changeTclTemp(-1)}
              className={styles.stepBtn}
              aria-label="Decrease temperature"
            >
              <Minus size={15} />
            </button>
            <button
              type="button"
              onClick={() => changeTclTemp(1)}
              className={styles.stepBtn}
              aria-label="Increase temperature"
            >
              <Plus size={15} />
            </button>
          </div>
        </div>

        <div className={styles.modeGrid}>
          {AC_MODES.map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setTclMode(mode)}
              className={`${styles.modeBtn} ${
                tclClimate.mode === mode ? styles.modeBtnActive : ''
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.footerBar}>
        <button
          type="button"
          onClick={cycleTclFanSpeed}
          className={styles.footerAction}
        >
          fan: <span className={styles.fanHighlight}>{tclClimate.fanSpeed}</span>
        </button>
        <button
          type="button"
          onClick={toggleTclSleepCurve}
          className={`${styles.footerAction} ${
            tclClimate.sleepCurve ? styles.sleepActive : ''
          }`}
        >
          sleep_curve: {tclClimate.sleepCurve ? 'on' : 'off'}
        </button>
      </div>
    </div>
  );
};
