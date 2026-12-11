// ======================================
// =========Code ส่วนของ Import & Initial Defaults ===============
// ======================================
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import {
  BRIDGE_STORAGE_KEY,
  DEFAULT_BRIDGE_SETTINGS,
} from '../types/dashboard.types';
import type {
  BridgeSettings,
  IotDeviceItem,
  LofiTrack,
  LogTone,
  SceneMode,
  TclAcMode,
  TclClimateState,
  TclFanSpeed,
  TerminalLogEntry,
  ToastItem,
} from '../types/dashboard.types';
import { useLofiSynth } from '../hooks/useLofiSynth';
import {
  supabase,
  PROFILE_KEY,
  isSupabaseConfigured,
} from '../services/supabaseClient';
import {
  fetchHaClimateState,
  sendHaClimateMode,
  sendHaClimatePower,
  sendHaClimateTemp,
} from '../services/homeAssistantService';

const DEFAULT_TCL_STATE: TclClimateState = {
  isOn: true,
  temp: 24,
  mode: 'cool',
  fanSpeed: 'quiet',
  sleepCurve: false,
};

const DEFAULT_IOT_DEVICES: IotDeviceItem[] = [
  { id: 'desk_lamp', name: 'Warm Desk Bar', meta: '2700K • 65%', state: true },
  { id: 'main_ac', name: 'TCL Wi-Fi AC', meta: 'cool • 24°C', state: true },
  { id: 'front_lock', name: 'Front Deadbolt', meta: 'locked', state: true },
  { id: 'printer_3d', name: 'Bambu P1S Plug', meta: '0.0 W idle', state: false },
  { id: 'rack_fan', name: 'Rack Exhaust', meta: '1,150 rpm', state: true },
  { id: 'monitors', name: 'Studio Speakers', meta: 'relay off', state: false },
];

const FAN_ORDER: TclFanSpeed[] = ['quiet', 'auto', 'med', 'high'];
const NOTES_STORAGE_KEY = 'lofi_home_notes';
const TCL_STORAGE_KEY = 'lofi_home_tcl_climate';
const IOT_STORAGE_KEY = 'lofi_home_iot_devices';

// ======================================
// =========Code ส่วนของ Context Interface ===============
// ======================================
interface DashboardContextValue {
  toasts: ToastItem[];
  showToast: (message: string) => void;
  terminalLogs: TerminalLogEntry[];
  appendTerminalLog: (text: string, tone?: LogTone) => void;
  clearTerminalLogs: () => void;

  tclClimate: TclClimateState;
  isHaLive: boolean;
  toggleTclPower: () => void;
  changeTclTemp: (delta: number) => void;
  setTclTargetTemp: (temp: number) => void;
  setTclMode: (mode: TclAcMode) => void;
  cycleTclFanSpeed: () => void;
  toggleTclSleepCurve: () => void;

  iotDevices: IotDeviceItem[];
  toggleIotDevice: (id: string) => void;
  applySceneDevices: (scene: SceneMode) => void;

  currentTrack: LofiTrack;
  isAudioPlaying: boolean;
  audioElapsed: number;
  toggleAudioPlay: () => void;
  setAudioPlaying: (play: boolean) => void;
  skipAudioTrack: (dir: 1 | -1) => void;
  scrubAudio: (ratio: number) => void;

  deskNotes: string;
  updateDeskNotes: (val: string) => void;
  clearDeskNotes: () => void;
  isNotesCloudSynced: boolean;

  bridgeSettings: BridgeSettings;
  updateBridgeSettings: (next: BridgeSettings) => void;
  isSettingsOpen: boolean;
  setIsSettingsOpen: (open: boolean) => void;

  triggerFocusAutomation: () => void;
}

const DashboardContext = createContext<DashboardContextValue | null>(null);

// ======================================
// =========Code ส่วนของ Provider State & Realtime Sync ===============
// ======================================
export const DashboardProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [terminalLogs, setTerminalLogs] = useState<TerminalLogEntry[]>([
    { id: 'init-1', text: '~ connected to home-os local daemon', tone: 'sage' },
    {
      id: 'init-2',
      text: "type 'help', 'arp -a', 'status', or 'clear'...",
      tone: 'muted',
    },
  ]);

  const [bridgeSettings, setBridgeSettings] = useState<BridgeSettings>(() => {
    try {
      const saved = localStorage.getItem(BRIDGE_STORAGE_KEY);
      return saved
        ? { ...DEFAULT_BRIDGE_SETTINGS, ...(JSON.parse(saved) as BridgeSettings) }
        : DEFAULT_BRIDGE_SETTINGS;
    } catch {
      return DEFAULT_BRIDGE_SETTINGS;
    }
  });

  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isHaLive, setIsHaLive] = useState<boolean>(false);

  const [tclClimate, setTclClimate] = useState<TclClimateState>(() => {
    try {
      const saved = localStorage.getItem(TCL_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as TclClimateState) : DEFAULT_TCL_STATE;
    } catch {
      return DEFAULT_TCL_STATE;
    }
  });

  const [iotDevices, setIotDevices] = useState<IotDeviceItem[]>(() => {
    try {
      const saved = localStorage.getItem(IOT_STORAGE_KEY);
      return saved
        ? (JSON.parse(saved) as IotDeviceItem[])
        : DEFAULT_IOT_DEVICES;
    } catch {
      return DEFAULT_IOT_DEVICES;
    }
  });

  const [deskNotes, setDeskNotes] = useState<string>(() => {
    return localStorage.getItem(NOTES_STORAGE_KEY) || '';
  });
  const [isNotesCloudSynced, setIsNotesCloudSynced] = useState<boolean>(false);

  const {
    currentTrack,
    isPlaying: isAudioPlaying,
    elapsedSeconds: audioElapsed,
    togglePlay,
    setPlaybackState,
    changeTrack,
    scrubToRatio,
  } = useLofiSynth();

  // ======================================
  // =========Code ส่วนของ Toast, Terminal & Bridge Helpers ===============
  // ======================================
  const showToast = useCallback((message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2400);
  }, []);

  const appendTerminalLog = useCallback(
    (text: string, tone: LogTone = 'default') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setTerminalLogs((prev) => [...prev.slice(-60), { id, text, tone }]);
    },
    []
  );

  const clearTerminalLogs = useCallback(() => {
    setTerminalLogs([]);
  }, []);

  const updateBridgeSettings = useCallback((next: BridgeSettings) => {
    setBridgeSettings(next);
    localStorage.setItem(BRIDGE_STORAGE_KEY, JSON.stringify(next));
  }, []);

  // ======================================
  // =========Code ส่วนของ Supabase & Home Assistant Sync ===============
  // ======================================
  const persistDeviceState = useCallback(
    async (nextTcl: TclClimateState, nextDevices: IotDeviceItem[]) => {
      localStorage.setItem(TCL_STORAGE_KEY, JSON.stringify(nextTcl));
      localStorage.setItem(IOT_STORAGE_KEY, JSON.stringify(nextDevices));

      const client = supabase;
      if (!client) return;
      const switchesMap = nextDevices.reduce<Record<string, boolean>>(
        (acc, d) => {
          acc[d.id] = d.state;
          return acc;
        },
        {}
      );

      await client.from('device_states').upsert({
        profile_key: PROFILE_KEY,
        tcl_climate: nextTcl,
        iot_switches: switchesMap,
        updated_at: new Date().toISOString(),
      });
    },
    []
  );

  useEffect(() => {
    const client = supabase;
    if (!client || !isSupabaseConfigured) return;

    const fetchInitialData = async () => {
      const [notesRes, devRes] = await Promise.all([
        client
          .from('desk_notes')
          .select('content')
          .eq('profile_key', PROFILE_KEY)
          .single(),
        client
          .from('device_states')
          .select('tcl_climate, iot_switches')
          .eq('profile_key', PROFILE_KEY)
          .single(),
      ]);

      if (!notesRes.error && notesRes.data) {
        setDeskNotes(notesRes.data.content ?? '');
        setIsNotesCloudSynced(true);
      }

      if (!devRes.error && devRes.data) {
        if (devRes.data.tcl_climate) {
          setTclClimate(devRes.data.tcl_climate as TclClimateState);
        }
        if (devRes.data.iot_switches) {
          const map = devRes.data.iot_switches as Record<string, boolean>;
          setIotDevices((prev) =>
            prev.map((d) =>
              typeof map[d.id] === 'boolean' ? { ...d, state: map[d.id] } : d
            )
          );
        }
      }
    };

    fetchInitialData();

    const channel = client
      .channel('state-notes-sync-channel')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'desk_notes',
          filter: `profile_key=eq.${PROFILE_KEY}`,
        },
        (payload) => {
          const next = payload.new as { content?: string };
          if (typeof next.content === 'string') setDeskNotes(next.content);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'device_states',
          filter: `profile_key=eq.${PROFILE_KEY}`,
        },
        (payload) => {
          const next = payload.new as {
            tcl_climate?: TclClimateState;
            iot_switches?: Record<string, boolean>;
          };
          if (next.tcl_climate) setTclClimate(next.tcl_climate);
          if (next.iot_switches) {
            const map = next.iot_switches;
            setIotDevices((prev) =>
              prev.map((d) =>
                typeof map[d.id] === 'boolean' ? { ...d, state: map[d.id] } : d
              )
            );
          }
        }
      )
      .subscribe();

    return () => {
      client.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    if (!bridgeSettings.haEnabled || !bridgeSettings.haToken) {
      setIsHaLive(false);
      return;
    }

    const syncFromHa = async () => {
      try {
        const liveTcl = await fetchHaClimateState(bridgeSettings, tclClimate);
        setTclClimate(liveTcl);
        setIsHaLive(true);
      } catch {
        setIsHaLive(false);
      }
    };

    syncFromHa();
    const timer = window.setInterval(syncFromHa, 15000);
    return () => window.clearInterval(timer);
  }, [bridgeSettings]);

  useEffect(() => {
    localStorage.setItem(NOTES_STORAGE_KEY, deskNotes);
    const client = supabase;
    if (!client || !isSupabaseConfigured) return;

    const timer = window.setTimeout(async () => {
      await client.from('desk_notes').upsert({
        profile_key: PROFILE_KEY,
        content: deskNotes,
        updated_at: new Date().toISOString(),
      });
    }, 500);

    return () => window.clearTimeout(timer);
  }, [deskNotes]);

  // ======================================
  // =========Code ส่วนของ TCL Climate & IoT Actions ===============
  // ======================================
  const syncAcIntoDevices = (
    nextTcl: TclClimateState,
    baseDevices: IotDeviceItem[]
  ): IotDeviceItem[] => {
    return baseDevices.map((dev) =>
      dev.id === 'main_ac'
        ? {
            ...dev,
            state: nextTcl.isOn,
            meta: nextTcl.isOn
              ? `${nextTcl.mode} • ${nextTcl.temp}°C`
              : 'standby',
          }
        : dev
    );
  };

  const toggleTclPower = useCallback(() => {
    setTclClimate((prev) => {
      const next: TclClimateState = { ...prev, isOn: !prev.isOn };
      const updatedDevices = syncAcIntoDevices(next, iotDevices);
      setIotDevices(updatedDevices);
      persistDeviceState(next, updatedDevices);

      if (bridgeSettings.haEnabled && bridgeSettings.haToken) {
        sendHaClimatePower(bridgeSettings, next.isOn, next.mode).catch(() =>
          appendTerminalLog('ha-bridge: failed to send power command', 'rose')
        );
      }

      appendTerminalLog(
        `tcl-home: power -> ${next.isOn ? 'ON' : 'OFF'}`,
        next.isOn ? 'sage' : 'muted'
      );
      return next;
    });
  }, [iotDevices, bridgeSettings, persistDeviceState, appendTerminalLog]);

  const changeTclTemp = useCallback(
    (delta: number) => {
      setTclClimate((prev) => {
        const clamped = Math.min(30, Math.max(16, prev.temp + delta));
        const next: TclClimateState = { ...prev, temp: clamped };
        const updatedDevices = syncAcIntoDevices(next, iotDevices);
        setIotDevices(updatedDevices);
        persistDeviceState(next, updatedDevices);

        if (bridgeSettings.haEnabled && bridgeSettings.haToken) {
          sendHaClimateTemp(bridgeSettings, clamped).catch(() =>
            appendTerminalLog('ha-bridge: failed to set temp', 'rose')
          );
        }

        appendTerminalLog(`tcl-home: target_temp = ${clamped}°C`, 'amber');
        return next;
      });
    },
    [iotDevices, bridgeSettings, persistDeviceState, appendTerminalLog]
  );

  const setTclTargetTemp = useCallback(
    (temp: number) => {
      const clamped = Math.min(30, Math.max(16, temp));
      setTclClimate((prev) => {
        const next: TclClimateState = { ...prev, isOn: true, temp: clamped };
        const updatedDevices = syncAcIntoDevices(next, iotDevices);
        setIotDevices(updatedDevices);
        persistDeviceState(next, updatedDevices);

        if (bridgeSettings.haEnabled && bridgeSettings.haToken) {
          sendHaClimatePower(bridgeSettings, true, next.mode)
            .then(() => sendHaClimateTemp(bridgeSettings, clamped))
            .catch(() => null);
        }
        return next;
      });
    },
    [iotDevices, bridgeSettings, persistDeviceState]
  );

  const setTclMode = useCallback(
    (mode: TclAcMode) => {
      setTclClimate((prev) => {
        const next: TclClimateState = { ...prev, mode };
        const updatedDevices = syncAcIntoDevices(next, iotDevices);
        setIotDevices(updatedDevices);
        persistDeviceState(next, updatedDevices);

        if (bridgeSettings.haEnabled && bridgeSettings.haToken) {
          sendHaClimateMode(bridgeSettings, mode).catch(() =>
            appendTerminalLog('ha-bridge: failed to set mode', 'rose')
          );
        }

        appendTerminalLog(`tcl-home: mode = ${mode.toUpperCase()}`, 'sage');
        return next;
      });
    },
    [iotDevices, bridgeSettings, persistDeviceState, appendTerminalLog]
  );

  const cycleTclFanSpeed = useCallback(() => {
    setTclClimate((prev) => {
      const idx = FAN_ORDER.indexOf(prev.fanSpeed);
      const nextFan = FAN_ORDER[(idx + 1) % FAN_ORDER.length];
      const next: TclClimateState = { ...prev, fanSpeed: nextFan };
      persistDeviceState(next, iotDevices);
      appendTerminalLog(`tcl-home: fan_speed = ${nextFan}`, 'amber');
      return next;
    });
  }, [iotDevices, persistDeviceState, appendTerminalLog]);

  const toggleTclSleepCurve = useCallback(() => {
    setTclClimate((prev) => {
      const nextCurve = !prev.sleepCurve;
      const next: TclClimateState = { ...prev, sleepCurve: nextCurve };
      persistDeviceState(next, iotDevices);
      appendTerminalLog(
        `tcl-home: sleep_curve ${nextCurve ? 'enabled (24°->26°)' : 'disabled'}`,
        'lavender'
      );
      showToast(`TCL Sleep Curve: ${nextCurve ? 'ON' : 'OFF'}`);
      return next;
    });
  }, [iotDevices, persistDeviceState, appendTerminalLog, showToast]);

  const toggleIotDevice = useCallback(
    (id: string) => {
      if (id === 'main_ac') {
        toggleTclPower();
        return;
      }
      setIotDevices((prev) => {
        const next = prev.map((dev) => {
          if (dev.id !== id) return dev;
          const nextState = !dev.state;
          let nextMeta = dev.meta;
          if (id === 'front_lock')
            nextMeta = nextState ? 'locked' : 'unlocked';
          if (id === 'printer_3d')
            nextMeta = nextState ? '115.2 W active' : '0.0 W idle';
          appendTerminalLog(
            `mqtt: ${id} -> ${nextState ? 'ON' : 'OFF'}`,
            'sage'
          );
          return { ...dev, state: nextState, meta: nextMeta };
        });
        persistDeviceState(tclClimate, next);
        return next;
      });
    },
    [tclClimate, toggleTclPower, persistDeviceState, appendTerminalLog]
  );

  const applySceneDevices = useCallback(
    (scene: SceneMode) => {
      const activeIdsByScene: Record<SceneMode, string[]> = {
        focus: ['desk_lamp', 'main_ac', 'front_lock', 'rack_fan'],
        rainy: ['desk_lamp', 'monitors', 'front_lock', 'rack_fan'],
        sleep: ['front_lock', 'rack_fan', 'main_ac'],
      };
      const activeList = activeIdsByScene[scene];
      const nextAcOn = activeList.includes('main_ac');
      const nextTcl: TclClimateState = { ...tclClimate, isOn: nextAcOn };
      const nextDevices = iotDevices.map((d) => ({
        ...d,
        state: activeList.includes(d.id),
      }));

      setTclClimate(nextTcl);
      setIotDevices(nextDevices);
      persistDeviceState(nextTcl, nextDevices);
      appendTerminalLog(`scene: applied '${scene}' preset`, 'amber');
      showToast(`Scene: ${scene}`);
    },
    [tclClimate, iotDevices, persistDeviceState, appendTerminalLog, showToast]
  );

  // ======================================
  // =========Code ส่วนของ Audio, Notes & Focus Automation ===============
  // ======================================
  const toggleAudioPlay = useCallback(() => {
    const nextPlay = !isAudioPlaying;
    togglePlay();
    appendTerminalLog(
      nextPlay
        ? `spotify: playing '${currentTrack.title}'`
        : 'spotify: paused playback',
      nextPlay ? 'spotify' : 'muted'
    );
  }, [isAudioPlaying, togglePlay, currentTrack.title, appendTerminalLog]);

  const skipAudioTrack = useCallback(
    (dir: 1 | -1) => {
      const nextTrack = changeTrack(dir);
      appendTerminalLog(`spotify: track -> ${nextTrack.title}`, 'spotify');
    },
    [changeTrack, appendTerminalLog]
  );

  const updateDeskNotes = useCallback((val: string) => {
    setDeskNotes(val);
  }, []);

  const clearDeskNotes = useCallback(() => {
    setDeskNotes('');
    showToast('Notes cleared');
  }, [showToast]);

  const triggerFocusAutomation = useCallback(() => {
    setTclTargetTemp(24);
    if (!isAudioPlaying) {
      setPlaybackState(true);
    }
    appendTerminalLog(
      'auto: focus started -> tcl 24°C + spotify on',
      'amber'
    );
    showToast('Focus Automation: TCL 24°C + Lofi ON');
  }, [
    setTclTargetTemp,
    isAudioPlaying,
    setPlaybackState,
    appendTerminalLog,
    showToast,
  ]);

  return (
    <DashboardContext.Provider
      value={{
        toasts,
        showToast,
        terminalLogs,
        appendTerminalLog,
        clearTerminalLogs,
        tclClimate,
        isHaLive,
        toggleTclPower,
        changeTclTemp,
        setTclTargetTemp,
        setTclMode,
        cycleTclFanSpeed,
        toggleTclSleepCurve,
        iotDevices,
        toggleIotDevice,
        applySceneDevices,
        currentTrack,
        isAudioPlaying,
        audioElapsed,
        toggleAudioPlay,
        setAudioPlaying: setPlaybackState,
        skipAudioTrack,
        scrubAudio: scrubToRatio,
        deskNotes,
        updateDeskNotes,
        clearDeskNotes,
        isNotesCloudSynced,
        bridgeSettings,
        updateBridgeSettings,
        isSettingsOpen,
        setIsSettingsOpen,
        triggerFocusAutomation,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
};

export const useDashboard = (): DashboardContextValue => {
  const ctx = useContext(DashboardContext);
  if (!ctx) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return ctx;
};
