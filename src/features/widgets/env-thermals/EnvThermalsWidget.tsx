// ======================================
// =========Code ส่วนของ Import & Live Weather State ===============
// ======================================
import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';
import type { LiveWeatherData } from '../../../types/dashboard.types';
import { fetchLiveWeather } from '../../../services/weatherService';
import { useDashboard } from '../../../context/DashboardContext';
import styles from './EnvThermalsWidget.module.css';

export const EnvThermalsWidget: React.FC = () => {
  const { bridgeSettings } = useDashboard();

  const [weather, setWeather] = useState<LiveWeatherData>({
    temperature: 25.4,
    feelsLike: 27.1,
    humidity: 58,
    pm25: 14.2,
    usAqi: 52,
    locationLabel: 'loading...',
    updatedAt: '--:--',
    isLive: false,
  });
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // ======================================
  // =========Code ส่วนของ Fetch & Auto-Refresh Effect ===============
  // ======================================
  const loadWeather = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const liveData = await fetchLiveWeather(bridgeSettings);
      setWeather(liveData);
    } catch {
      setWeather((prev) => ({ ...prev, isLive: false }));
    } finally {
      setIsRefreshing(false);
    }
  }, [bridgeSettings]);

  useEffect(() => {
    loadWeather();
    const timer = window.setInterval(loadWeather, 300000);
    return () => window.clearInterval(timer);
  }, [loadWeather]);

  const pmValue = weather.pm25;
  const pmToneClass =
    pmValue === null
      ? styles.pmNormal
      : pmValue <= 25
        ? styles.pmGood
        : pmValue <= 50
          ? styles.pmModerate
          : styles.pmHigh;

  // ======================================
  // =========Code ส่วนของ Render UI (JSX) ===============
  // ======================================
  return (
    <div className={styles.wrapper}>
      {/* ====================================== */}
      {/* =========Code ส่วนของ Temperature & PM2.5 Metrics =============== */}
      {/* ====================================== */}
      <div className={styles.metricsRow}>
        <div>
          <div className={styles.primaryTemp}>
            {weather.temperature.toFixed(1)}°
          </div>
          <div className={styles.metaLabel}>
            rh {weather.humidity}% • feels {weather.feelsLike.toFixed(1)}°
          </div>
        </div>

        <div className={styles.rackBox}>
          <div className={`${styles.rackTemp} ${pmToneClass}`}>
            {pmValue !== null ? pmValue.toFixed(1) : '--'}
          </div>
          <div className={styles.metaLabel}>pm2.5 µg/m³</div>
        </div>
      </div>

      {/* ====================================== */}
      {/* =========Code ส่วนของ Location & Sync Footer =============== */}
      {/* ====================================== */}
      <div className={styles.footerBar}>
        <span className={styles.locationText}>{weather.locationLabel}</span>
        <button
          type="button"
          onClick={loadWeather}
          className={styles.refreshBtn}
          title="อัปเดตสภาพอากาศและฝุ่นล่าสุด"
        >
          <RefreshCw
            size={11}
            className={isRefreshing ? styles.spinning : ''}
          />
          <span className={weather.isLive ? styles.rpmValue : ''}>
            {weather.isLive ? `live ${weather.updatedAt}` : 'offline'}
          </span>
        </button>
      </div>
    </div>
  );
};
