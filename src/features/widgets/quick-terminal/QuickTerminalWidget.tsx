// ======================================
// =========Code ส่วนของ Import & Tone Map ===============
// ======================================
import React, { useState, useEffect, useRef } from 'react';
import { Terminal } from 'lucide-react';
import {
  DEFAULT_WIFI_CLIENTS,
  WIFI_STORAGE_KEY,
} from '../../../types/dashboard.types';
import type { LogTone, WifiClientItem } from '../../../types/dashboard.types';
import { useDashboard } from '../../../context/DashboardContext';
import styles from './QuickTerminalWidget.module.css';

const QUICK_COMMANDS = ['help', 'status', 'arp -a', 'wol pc', 'clear'];

// ======================================
// =========Code ส่วนของ QuickTerminalWidget Component ===============
// ======================================
export const QuickTerminalWidget: React.FC = () => {
  const {
    terminalLogs,
    appendTerminalLog,
    clearTerminalLogs,
    tclClimate,
    iotDevices,
    currentTrack,
    isAudioPlaying,
    setTclTargetTemp,
    showToast,
  } = useDashboard();

  const [inputCmd, setInputCmd] = useState<string>('');
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const toneClassMap: Record<LogTone, string> = {
    default: styles.toneDefault,
    sage: styles.toneSage,
    amber: styles.toneAmber,
    rose: styles.toneRose,
    lavender: styles.toneLavender,
    spotify: styles.toneSpotify,
    muted: styles.toneMuted,
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [terminalLogs]);

  // ======================================
  // =========Code ส่วนของ CLI Command Executor ===============
  // ======================================
  const executeCommand = (rawCmd: string) => {
    const cmd = rawCmd.trim();
    if (!cmd) return;

    appendTerminalLog(`lofi@desk:~$ ${cmd}`, 'default');
    const lower = cmd.toLowerCase();

    if (lower === 'clear') {
      clearTerminalLogs();
      return;
    }

    if (lower === 'help') {
      appendTerminalLog(
        'commands: status | arp -a | wol pc | tcl <16-30> | clear',
        'amber'
      );
      return;
    }

    if (lower === 'status') {
      const activeIot = iotDevices.filter((d) => d.state).length;
      appendTerminalLog(
        `ac: ${tclClimate.isOn ? `${tclClimate.temp}°C (${tclClimate.mode})` : 'OFF'} | iot: ${activeIot}/${iotDevices.length} on`,
        'sage'
      );
      appendTerminalLog(
        `audio: ${isAudioPlaying ? `playing '${currentTrack.title}'` : 'paused'}`,
        'spotify'
      );
      return;
    }

    if (lower === 'arp -a') {
      let list = DEFAULT_WIFI_CLIENTS;
      try {
        const saved = localStorage.getItem(WIFI_STORAGE_KEY);
        if (saved) list = JSON.parse(saved) as WifiClientItem[];
      } catch {
        // Fallback to default hosts
      }
      list.forEach((host) => {
        appendTerminalLog(
          `? (${host.ip}) at ${host.mac} [${host.hostname}] ${host.blocked ? 'BLOCKED' : 'OK'}`,
          host.blocked ? 'rose' : 'muted'
        );
      });
      return;
    }

    if (lower === 'wol pc') {
      appendTerminalLog(
        'wol: magic packet sent -> A8:A1:59:4D:12:01 (workstation-pc)',
        'lavender'
      );
      showToast('Sent Wake-on-LAN to workstation-pc');
      return;
    }

    if (lower.startsWith('tcl ')) {
      const val = Number(lower.replace('tcl ', '').trim());
      if (!Number.isNaN(val) && val >= 16 && val <= 30) {
        setTclTargetTemp(val);
        appendTerminalLog(`tcl-cli: set target temp -> ${val}°C`, 'sage');
        showToast(`TCL AC set to ${val}°C`);
        return;
      }
    }

    appendTerminalLog(
      `bash: command not found: ${cmd} (try 'help')`,
      'rose'
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeCommand(inputCmd);
    setInputCmd('');
  };

  // ======================================
  // =========Code ส่วนของ Render UI (JSX) ===============
  // ======================================
  return (
    <div className={styles.wrapper}>
      {/* ====================================== */}
      {/* =========Code ส่วนของ Quick Command Chips =============== */}
      {/* ====================================== */}
      <div className={styles.quickRow}>
        {QUICK_COMMANDS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => executeCommand(chip)}
            className={styles.quickChip}
          >
            {chip}
          </button>
        ))}
      </div>

      {/* ====================================== */}
      {/* =========Code ส่วนของ Log Output Viewport =============== */}
      {/* ====================================== */}
      <div ref={scrollRef} className={styles.logViewport}>
        {terminalLogs.map((entry) => (
          <div
            key={entry.id}
            className={`${styles.logLine} ${toneClassMap[entry.tone]}`}
          >
            {entry.text}
          </div>
        ))}
      </div>

      {/* ====================================== */}
      {/* =========Code ส่วนของ Prompt Input Form =============== */}
      {/* ====================================== */}
      <form onSubmit={handleSubmit} className={styles.promptForm}>
        <span className={styles.promptPrefix}>
          <Terminal size={12} />
          ~$
        </span>
        <input
          type="text"
          value={inputCmd}
          onChange={(e) => setInputCmd(e.target.value)}
          placeholder="type command (help, status, arp -a)..."
          className={styles.promptInput}
        />
      </form>
    </div>
  );
};
