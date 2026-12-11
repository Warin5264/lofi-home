// ======================================
// =========Code ส่วนของ Import & History Seed ===============
// ======================================
import React, { useState, useEffect, useRef } from 'react';
import { Server, HardDrive, ArrowDown, ArrowUp } from 'lucide-react';
import { useDashboard } from '../../../context/DashboardContext';
import styles from './NetworkNodesWidget.module.css';

const POINTS_COUNT = 34;

// ======================================
// =========Code ส่วนของ NetworkNodesWidget Component ===============
// ======================================
export const NetworkNodesWidget: React.FC = () => {
  const { appendTerminalLog, showToast } = useDashboard();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [downSeries, setDownSeries] = useState<number[]>(() =>
    Array.from({ length: POINTS_COUNT }, () => 95 + Math.random() * 85)
  );
  const [upSeries, setUpSeries] = useState<number[]>(() =>
    Array.from({ length: POINTS_COUNT }, () => 22 + Math.random() * 28)
  );

  const currentDown = downSeries[downSeries.length - 1] ?? 128.4;
  const currentUp = upSeries[upSeries.length - 1] ?? 34.2;

  // ======================================
  // =========Code ส่วนของ Live Throughput Interval ===============
  // ======================================
  useEffect(() => {
    const timer = window.setInterval(() => {
      setDownSeries((prev) => [
        ...prev.slice(1),
        +(85 + Math.random() * 115).toFixed(1),
      ]);
      setUpSeries((prev) => [
        ...prev.slice(1),
        +(18 + Math.random() * 36).toFixed(1),
      ]);
    }, 1400);

    return () => window.clearInterval(timer);
  }, []);

  // ======================================
  // =========Code ส่วนของ HTML5 Canvas Graph Renderer ===============
  // ======================================
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;
    const maxVal = 240;

    ctx.clearRect(0, 0, w, h);

    // Subtle Grid Lines
    ctx.strokeStyle = 'rgba(56, 50, 46, 0.55)';
    ctx.lineWidth = 1;
    [0.25, 0.5, 0.75].forEach((ratio) => {
      const y = h * ratio;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    });

    const drawCurve = (
      data: number[],
      strokeColor: string,
      fillTop: string
    ) => {
      if (data.length < 2) return;
      const stepX = w / (data.length - 1);

      ctx.beginPath();
      data.forEach((val, idx) => {
        const x = idx * stepX;
        const y = h - Math.min(1, val / maxVal) * (h - 10) - 4;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, fillTop);
      grad.addColorStop(1, 'rgba(24, 22, 21, 0)');
      ctx.fillStyle = grad;
      ctx.fill();
    };

    drawCurve(downSeries, '#94b49f', 'rgba(148, 180, 159, 0.25)');
    drawCurve(upSeries, '#b4a7d6', 'rgba(180, 167, 214, 0.2)');
  }, [downSeries, upSeries]);

  const handleInspectNode = (nodeName: string, summary: string) => {
    appendTerminalLog(`ssh: healthcheck ${nodeName} -> ${summary}`, 'lavender');
    showToast(`${nodeName}: ${summary}`);
  };

  // ======================================
  // =========Code ส่วนของ Render UI (JSX) ===============
  // ======================================
  return (
    <div className={styles.wrapper}>
      {/* ====================================== */}
      {/* =========Code ส่วนของ WAN Speed Header =============== */}
      {/* ====================================== */}
      <div className={styles.speedBar}>
        <div className={styles.wanLabel}>wan0 • fiber 1000/500 mbps</div>
        <div className={styles.speedMetrics}>
          <span className={styles.downBadge}>
            <ArrowDown size={12} />
            {currentDown.toFixed(1)} Mbps
          </span>
          <span className={styles.upBadge}>
            <ArrowUp size={12} />
            {currentUp.toFixed(1)} Mbps
          </span>
        </div>
      </div>

      {/* ====================================== */}
      {/* =========Code ส่วนของ Realtime Canvas Chart =============== */}
      {/* ====================================== */}
      <div className={styles.canvasBox}>
        <canvas ref={canvasRef} className={styles.trafficCanvas} />
      </div>

      {/* ====================================== */}
      {/* =========Code ส่วนของ Proxmox & TrueNAS Nodes =============== */}
      {/* ====================================== */}
      <div className={styles.nodesRow}>
        <button
          type="button"
          onClick={() =>
            handleInspectNode('proxmox-ve', 'CPU 18% • RAM 21.4/64GB')
          }
          className={styles.nodeCard}
        >
          <div className={styles.nodeLeft}>
            <Server size={15} className={styles.nodeIconSage} />
            <div>
              <div className={styles.nodeTitle}>proxmox.ve (pve-01)</div>
              <div className={styles.nodeMeta}>
                6 lxc • 3 vm • cpu 18% • ram 21.4 GB
              </div>
            </div>
          </div>
          <span className={styles.statusOnline}>online</span>
        </button>

        <button
          type="button"
          onClick={() =>
            handleInspectNode('truenas-scale', 'ZFS HEALTHY • 8.4/16TB used')
          }
          className={styles.nodeCard}
        >
          <div className={styles.nodeLeft}>
            <HardDrive size={15} className={styles.nodeIconAmber} />
            <div>
              <div className={styles.nodeTitle}>truenas.scale (tank-01)</div>
              <div className={styles.nodeMeta}>
                zfs raidz1 • 8.4 / 16.0 TB (52%) • 34°C
              </div>
            </div>
          </div>
          <span className={styles.statusOnline}>healthy</span>
        </button>
      </div>
    </div>
  );
};
