// ======================================
// =========Code ส่วนของ Import & Browser API Interfaces ===============
// ======================================
import { useState, useEffect, useCallback } from 'react';

interface BatteryManagerLike {
  level: number;
  charging: boolean;
  addEventListener: (type: string, listener: () => void) => void;
  removeEventListener: (type: string, listener: () => void) => void;
}

interface NetworkInformationLike {
  downlink?: number;
  effectiveType?: string;
}

// ======================================
// =========Code ส่วนของ Live System & Latency Hook ===============
// ======================================
export const useLiveSystemMetrics = () => {
  const [pingMs, setPingMs] = useState<number>(18.0);
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [batteryPct, setBatteryPct] = useState<number | null>(null);
  const [isCharging, setIsCharging] = useState<boolean>(true);
  const [downlinkMbps, setDownlinkMbps] = useState<number | null>(null);
  const [netType, setNetType] = useState<string>('lan/wifi');
  const [fallbackWatts, setFallbackWatts] = useState<number>(284);

  const measureRealPing = useCallback(async () => {
    setIsOnline(navigator.onLine);
    if (!navigator.onLine) return;

    const conn = (
      navigator as unknown as { connection?: NetworkInformationLike }
    ).connection;
    if (conn) {
      if (typeof conn.downlink === 'number') setDownlinkMbps(conn.downlink);
      if (conn.effectiveType) setNetType(conn.effectiveType);
    }

    const start = performance.now();
    try {
      await fetch(
        `https://1.1.1.1/cdn-cgi/trace?t=${Date.now()}`,
        {
          mode: 'no-cors',
          cache: 'no-store',
        }
      );
      const elapsed = performance.now() - start;
      setPingMs(+(Math.max(1.0, elapsed)).toFixed(1));
    } catch {
      setIsOnline(false);
    }
  }, []);

  useEffect(() => {
    measureRealPing();
    const timer = window.setInterval(() => {
      measureRealPing();
      setFallbackWatts(Math.floor(278 + Math.random() * 14));
    }, 5000);

    return () => window.clearInterval(timer);
  }, [measureRealPing]);

  useEffect(() => {
    const navWithBat = navigator as unknown as {
      getBattery?: () => Promise<BatteryManagerLike>;
    };
    if (!navWithBat.getBattery) return;

    let batteryRef: BatteryManagerLike | null = null;
    const syncBattery = () => {
      if (!batteryRef) return;
      setBatteryPct(Math.round(batteryRef.level * 100));
      setIsCharging(batteryRef.charging);
    };

    navWithBat
      .getBattery()
      .then((bat) => {
        batteryRef = bat;
        syncBattery();
        bat.addEventListener('levelchange', syncBattery);
        bat.addEventListener('chargingchange', syncBattery);
      })
      .catch(() => {
        // Ignore unsupported battery permission
      });

    return () => {
      if (batteryRef) {
        batteryRef.removeEventListener('levelchange', syncBattery);
        batteryRef.removeEventListener('chargingchange', syncBattery);
      }
    };
  }, []);

  return {
    pingMs,
    isOnline,
    batteryPct,
    isCharging,
    downlinkMbps,
    netType,
    fallbackWatts,
    refreshPing: measureRealPing,
  };
};
