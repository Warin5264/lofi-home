// ======================================
// =========Code ส่วนของ Import & Filter Types ===============
// ======================================
import React, { useState } from 'react';
import { RefreshCw, Copy, Ban, CheckCircle2 } from 'lucide-react';
import {
  DEFAULT_WIFI_CLIENTS,
  WIFI_STORAGE_KEY,
} from '../../../types/dashboard.types';
import type { WifiBand, WifiClientItem } from '../../../types/dashboard.types';
import { useDashboard } from '../../../context/DashboardContext';
import styles from './WifiClientsWidget.module.css';

type FilterTab = 'all' | WifiBand;

// ======================================
// =========Code ส่วนของ WifiClientsWidget Component ===============
// ======================================
export const WifiClientsWidget: React.FC = () => {
  const { appendTerminalLog, showToast } = useDashboard();

  const [clients, setClients] = useState<WifiClientItem[]>(() => {
    try {
      const saved = localStorage.getItem(WIFI_STORAGE_KEY);
      return saved
        ? (JSON.parse(saved) as WifiClientItem[])
        : DEFAULT_WIFI_CLIENTS;
    } catch {
      return DEFAULT_WIFI_CLIENTS;
    }
  });

  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [isScanning, setIsScanning] = useState<boolean>(false);

  const saveClients = (next: WifiClientItem[]) => {
    setClients(next);
    localStorage.setItem(WIFI_STORAGE_KEY, JSON.stringify(next));
  };

  // ======================================
  // =========Code ส่วนของ Copy, Scan & Block Handlers ===============
  // ======================================
  const handleCopyValue = async (label: string) => {
    try {
      await navigator.clipboard.writeText(label);
      showToast(`Copied: ${label}`);
    } catch {
      showToast(label);
    }
  };

  const handleArpScan = () => {
    if (isScanning) return;
    setIsScanning(true);
    appendTerminalLog('arp-scan: probing subnet 192.168.1.0/24...', 'amber');

    window.setTimeout(() => {
      const refreshed = clients.map((item) => ({
        ...item,
        signalDbm: Math.max(
          -78,
          Math.min(-36, item.signalDbm + Math.floor(Math.random() * 7) - 3)
        ),
      }));
      saveClients(refreshed);
      setIsScanning(false);
      appendTerminalLog(
        `arp-scan: ${refreshed.length} wireless hosts verified`,
        'sage'
      );
      showToast(`ARP Scan complete (${refreshed.length} hosts)`);
    }, 650);
  };

  const handleToggleBlock = (target: WifiClientItem) => {
    const nextBlocked = !target.blocked;
    const updated = clients.map((c) =>
      c.id === target.id ? { ...c, blocked: nextBlocked } : c
    );
    saveClients(updated);

    appendTerminalLog(
      nextBlocked
        ? `unifi-ap: blocked mac ${target.mac} (${target.hostname})`
        : `unifi-ap: unblocked mac ${target.mac} (${target.hostname})`,
      nextBlocked ? 'rose' : 'sage'
    );
    showToast(
      nextBlocked
        ? `Blocked ${target.hostname}`
        : `Unblocked ${target.hostname}`
    );
  };

  const filteredClients =
    activeTab === 'all'
      ? clients
      : clients.filter((item) => item.band === activeTab);

  // ======================================
  // =========Code ส่วนของ Render UI (JSX) ===============
  // ======================================
  return (
    <div className={styles.wrapper}>
      {/* ====================================== */}
      {/* =========Code ส่วนของ Filter Tabs & ARP Scan Button =============== */}
      {/* ====================================== */}
      <div className={styles.toolbar}>
        <div className={styles.filterGroup}>
          {(['all', '5g', 'iot'] as FilterTab[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`${styles.filterBtn} ${
                activeTab === tab ? styles.filterBtnActive : ''
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleArpScan}
          className={styles.scanBtn}
        >
          <RefreshCw
            size={12}
            className={isScanning ? styles.spinningIcon : ''}
          />
          {isScanning ? 'scanning...' : 'arp scan'}
        </button>
      </div>

      {/* ====================================== */}
      {/* =========Code ส่วนของ Connected Hosts Table =============== */}
      {/* ====================================== */}
      <div className={styles.tableScroll}>
        <table className={styles.hostTable}>
          <thead>
            <tr>
              <th>host</th>
              <th>ip / mac (click copy)</th>
              <th>band</th>
              <th>rssi</th>
              <th>action</th>
            </tr>
          </thead>
          <tbody>
            {filteredClients.map((client) => (
              <tr
                key={client.id}
                className={client.blocked ? styles.rowBlocked : ''}
              >
                <td className={styles.hostCell}>{client.hostname}</td>
                <td>
                  <div className={styles.copyGroup}>
                    <button
                      type="button"
                      onClick={() => handleCopyValue(client.ip)}
                      className={styles.copyChip}
                      title="คลิกเพื่อคัดลอก IP"
                    >
                      {client.ip}
                      <Copy size={10} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopyValue(client.mac)}
                      className={styles.macChip}
                      title="คลิกเพื่อคัดลอก MAC"
                    >
                      {client.mac}
                    </button>
                  </div>
                </td>
                <td>
                  <span
                    className={`${styles.bandBadge} ${
                      client.band === '5g' ? styles.band5g : styles.bandIot
                    }`}
                  >
                    {client.band === '5g' ? '5GHz' : 'IoT 2.4'}
                  </span>
                </td>
                <td className={styles.signalCell}>{client.signalDbm} dBm</td>
                <td>
                  <button
                    type="button"
                    onClick={() => handleToggleBlock(client)}
                    className={`${styles.kickBtn} ${
                      client.blocked ? styles.unblockBtn : ''
                    }`}
                  >
                    {client.blocked ? (
                      <>
                        <CheckCircle2 size={11} />
                        allow
                      </>
                    ) : (
                      <>
                        <Ban size={11} />
                        kick
                      </>
                    )}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
