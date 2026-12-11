// ======================================
// =========Code ส่วนของ Import & Live Metrics Hook ===============
// ======================================
import React from 'react';
import { useLiveSystemMetrics } from '../../../hooks/useLiveSystemMetrics';
import styles from './UpsPowerWidget.module.css';

export const UpsPowerWidget: React.FC = () => {
  const {
    pingMs,
    isOnline,
    batteryPct,
    isCharging,
    downlinkMbps,
    netType,
    fallbackWatts,
  } = useLiveSystemMetrics();

  // ======================================
  // =========Code ส่วนของ Render UI (JSX) ===============
  // ======================================
  return (
    <div className={styles.wrapper}>
      <div className={styles.metricsRow}>
        <div>
          <div className={styles.wattsValue}>
            {batteryPct !== null ? `${batteryPct}%` : `${fallbackWatts} W`}
          </div>
          <div className={styles.metaLabel}>
            {batteryPct !== null
              ? `device battery • ${isCharging ? 'charging' : 'on battery'}`
              : 'ups load • battery 100%'}
          </div>
        </div>

        <div className={styles.rightGroup}>
          <div className={styles.adguardRatio}>
            {downlinkMbps !== null ? `${downlinkMbps} Mb/s` : 'online'}
          </div>
          <div className={styles.metaLabel}>link ({netType})</div>
        </div>
      </div>

      <div className={styles.footerBar}>
        <span>
          wan ping:{' '}
          <strong className={styles.pingHighlight}>
            {isOnline ? `${pingMs.toFixed(1)} ms` : 'offline'}
          </strong>
        </span>
        <span className={styles.costHighlight}>
          {isOnline ? '1.1.1.1 live' : 'disconnected'}
        </span>
      </div>
    </div>
  );
};
