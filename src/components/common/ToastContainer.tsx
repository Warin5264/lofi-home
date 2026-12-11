// ======================================
// =========Code ส่วนของ Import & Toast Component ===============
// ======================================
import React from 'react';
import { useDashboard } from '../../context/DashboardContext';
import styles from './ToastContainer.module.css';

export const ToastContainer: React.FC = () => {
  const { toasts } = useDashboard();

  if (toasts.length === 0) return null;

  return (
    <div className={styles.toastViewport}>
      {toasts.map((item) => (
        <div key={item.id} className={styles.toastItem}>
          <span className={styles.toastDot} />
          <span>{item.message}</span>
        </div>
      ))}
    </div>
  );
};
