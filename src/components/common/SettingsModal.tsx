// ======================================
// =========Code ส่วนของ Import & Modal State ===============
// ======================================
import React, { useState, useEffect } from 'react';
import { X, Wifi, MapPin, CheckCircle2, AlertCircle } from 'lucide-react';
import type { BridgeSettings } from '../../types/dashboard.types';
import { testHaConnection } from '../../services/homeAssistantService';
import { useDashboard } from '../../context/DashboardContext';
import styles from './SettingsModal.module.css';

export const SettingsModal: React.FC = () => {
  const {
    isSettingsOpen,
    setIsSettingsOpen,
    bridgeSettings,
    updateBridgeSettings,
    showToast,
  } = useDashboard();

  const [draft, setDraft] = useState<BridgeSettings>(bridgeSettings);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    detail: string;
  } | null>(null);
  const [isTesting, setIsTesting] = useState<boolean>(false);

  useEffect(() => {
    if (isSettingsOpen) {
      setDraft(bridgeSettings);
      setTestResult(null);
    }
  }, [isSettingsOpen, bridgeSettings]);

  if (!isSettingsOpen) return null;

  // ======================================
  // =========Code ส่วนของ Test & Save Handlers ===============
  // ======================================
  const handleTestHa = async () => {
    setIsTesting(true);
    setTestResult(null);
    const result = await testHaConnection(draft);
    setTestResult(result);
    setIsTesting(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateBridgeSettings(draft);
    setIsSettingsOpen(false);
    showToast('Saved live bridge settings');
  };

  // ======================================
  // =========Code ส่วนของ Render UI (JSX) ===============
  // ======================================
  return (
    <div className={styles.backdrop}>
      <div className={styles.modalCard}>
        {/* ====================================== */}
        {/* =========Code ส่วนของ Modal Header =============== */}
        {/* ====================================== */}
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>system.bridge & live sensors</h2>
          <button
            type="button"
            onClick={() => setIsSettingsOpen(false)}
            className={styles.closeBtn}
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSave} className={styles.formBody}>
          {/* ====================================== */}
          {/* =========Code ส่วนของ Open-Meteo Weather Section =============== */}
          {/* ====================================== */}
          <div className={styles.sectionBox}>
            <div className={styles.sectionTitle}>
              <MapPin size={14} />
              Open-Meteo Weather & PM2.5
            </div>

            <label className={styles.checkboxRow}>
              <input
                type="checkbox"
                checked={draft.useBrowserGps}
                onChange={(e) =>
                  setDraft({ ...draft, useBrowserGps: e.target.checked })
                }
              />
              <span>ใช้พิกัด GPS อัตโนมัติจากเบราว์เซอร์ (หากไม่อนุญาตจะใช้พิกัดด้านล่างแทน)</span>
            </label>

            <div className={styles.coordGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Latitude</label>
                <input
                  type="text"
                  value={draft.weatherLat}
                  onChange={(e) =>
                    setDraft({ ...draft, weatherLat: e.target.value })
                  }
                  className={styles.textInput}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Longitude</label>
                <input
                  type="text"
                  value={draft.weatherLon}
                  onChange={(e) =>
                    setDraft({ ...draft, weatherLon: e.target.value })
                  }
                  className={styles.textInput}
                />
              </div>
            </div>
          </div>

          {/* ====================================== */}
          {/* =========Code ส่วนของ Home Assistant TCL Bridge Section =============== */}
          {/* ====================================== */}
          <div className={styles.sectionBox}>
            <div className={styles.sectionTitle}>
              <Wifi size={14} />
              TCL Wi-Fi AC Bridge (Home Assistant API)
            </div>

            <label className={styles.checkboxRow}>
              <input
                type="checkbox"
                checked={draft.haEnabled}
                onChange={(e) =>
                  setDraft({ ...draft, haEnabled: e.target.checked })
                }
              />
              <span>เปิดโหมดสั่งงานแอร์ TCL ของจริงผ่าน Home Assistant</span>
            </label>

            <label className={styles.checkboxRow}>
              <input
                type="checkbox"
                checked={draft.useVercelProxy}
                onChange={(e) =>
                  setDraft({ ...draft, useVercelProxy: e.target.checked })
                }
              />
              <span>ส่งคำสั่งผ่าน Vercel Proxy (/api/ha-proxy) เพื่อเลี่ยงปัญหา CORS</span>
            </label>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel}>Home Assistant URL</label>
              <input
                type="text"
                value={draft.haBaseUrl}
                onChange={(e) =>
                  setDraft({ ...draft, haBaseUrl: e.target.value })
                }
                placeholder="http://192.168.1.50:8123"
                className={styles.textInput}
              />
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel}>
                Long-Lived Access Token
              </label>
              <input
                type="password"
                value={draft.haToken}
                onChange={(e) =>
                  setDraft({ ...draft, haToken: e.target.value })
                }
                placeholder="วาง Token จากหน้า Profile ของ Home Assistant"
                className={styles.textInput}
              />
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel}>TCL Climate Entity ID</label>
              <input
                type="text"
                value={draft.tclEntityId}
                onChange={(e) =>
                  setDraft({ ...draft, tclEntityId: e.target.value })
                }
                placeholder="climate.tcl_ac"
                className={styles.textInput}
              />
            </div>

            <div className={styles.testRow}>
              <button
                type="button"
                onClick={handleTestHa}
                className={styles.testBtn}
              >
                {isTesting ? 'กำลังทดสอบ...' : 'ทดสอบการเชื่อมต่อแอร์'}
              </button>

              {testResult && (
                <span
                  className={
                    testResult.ok ? styles.testSuccess : styles.testError
                  }
                >
                  {testResult.ok ? (
                    <CheckCircle2 size={13} />
                  ) : (
                    <AlertCircle size={13} />
                  )}
                  {testResult.detail}
                </span>
              )}
            </div>
          </div>

          {/* ====================================== */}
          {/* =========Code ส่วนของ Modal Footer Actions =============== */}
          {/* ====================================== */}
          <div className={styles.footerBtns}>
            <button
              type="button"
              onClick={() => setIsSettingsOpen(false)}
              className={styles.cancelBtn}
            >
              ยกเลิก
            </button>
            <button type="submit" className={styles.saveBtn}>
              บันทึกการตั้งค่า
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
