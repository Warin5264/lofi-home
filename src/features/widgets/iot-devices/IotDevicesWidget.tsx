// ======================================
// =========Code ส่วนของ Import & Icon Resolver ===============
// ======================================
import React from 'react';
import { Lightbulb, Wind, Lock, Cpu, Fan, Volume2 } from 'lucide-react';
import { useDashboard } from '../../../context/DashboardContext';
import styles from './IotDevicesWidget.module.css';

const renderEntityIcon = (id: string) => {
  switch (id) {
    case 'desk_lamp':
      return <Lightbulb size={14} />;
    case 'main_ac':
      return <Wind size={14} />;
    case 'front_lock':
      return <Lock size={14} />;
    case 'printer_3d':
      return <Cpu size={14} />;
    case 'rack_fan':
      return <Fan size={14} />;
    default:
      return <Volume2 size={14} />;
  }
};

// ======================================
// =========Code ส่วนของ IotDevicesWidget Component ===============
// ======================================
export const IotDevicesWidget: React.FC = () => {
  const { iotDevices, toggleIotDevice } = useDashboard();
  const activeCount = iotDevices.filter((item) => item.state).length;

  // ======================================
  // =========Code ส่วนของ Render UI (JSX) ===============
  // ======================================
  return (
    <div className={styles.wrapper}>
      {/* ====================================== */}
      {/* =========Code ส่วนของ Broker & Active Summary =============== */}
      {/* ====================================== */}
      <div className={styles.topRow}>
        <span className={styles.brokerTag}>mqtt://home.lan:1883</span>
        <span className={styles.activeCount}>
          {activeCount}/{iotDevices.length} active
        </span>
      </div>

      {/* ====================================== */}
      {/* =========Code ส่วนของ 6 Entity Switches Grid =============== */}
      {/* ====================================== */}
      <div className={styles.switchGrid}>
        {iotDevices.map((device) => (
          <button
            key={device.id}
            type="button"
            onClick={() => toggleIotDevice(device.id)}
            className={`${styles.entityBtn} ${
              device.state ? styles.entityActive : styles.entityIdle
            }`}
          >
            <div className={styles.entityTop}>
              <span className={styles.iconWrap}>
                {renderEntityIcon(device.id)}
              </span>
              <span className={styles.stateDot} />
            </div>
            <div className={styles.entityName}>{device.name}</div>
            <div className={styles.entityMeta}>{device.meta}</div>
          </button>
        ))}
      </div>
    </div>
  );
};
