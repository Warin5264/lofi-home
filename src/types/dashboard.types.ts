// ======================================
// =========Code ส่วนของ Core Dashboard Types ===============
// ======================================
export type SceneMode = 'focus' | 'rainy' | 'sleep';

export type WidgetColSpan = 3 | 4 | 5 | 6 | 7 | 8 | 12;

export type WidgetId =
  | 'env-thermals'
  | 'ups-power'
  | 'spotify-connect'
  | 'tcl-climate'
  | 'focus-pomodoro'
  | 'desk-notes'
  | 'iot-devices'
  | 'network-nodes'
  | 'wifi-clients'
  | 'quick-terminal';

// ======================================
// =========Code ส่วนของ Smart Home & Audio State Types ===============
// ======================================
export type TclAcMode = 'cool' | 'dry' | 'fan' | 'eco';
export type TclFanSpeed = 'quiet' | 'auto' | 'med' | 'high';

export interface TclClimateState {
  isOn: boolean;
  temp: number;
  mode: TclAcMode;
  fanSpeed: TclFanSpeed;
  sleepCurve: boolean;
  roomTemp?: number;
}

export interface IotDeviceItem {
  id: string;
  name: string;
  meta: string;
  state: boolean;
}

export interface ToastItem {
  id: string;
  message: string;
}

export type LogTone =
  | 'default'
  | 'sage'
  | 'amber'
  | 'rose'
  | 'lavender'
  | 'spotify'
  | 'muted';

export interface TerminalLogEntry {
  id: string;
  text: string;
  tone: LogTone;
}

export interface LofiTrack {
  title: string;
  artist: string;
  duration: number;
  freqs: number[];
}

// ======================================
// =========Code ส่วนของ Live Weather & API Bridge Types ===============
// ======================================
export interface LiveWeatherData {
  temperature: number;
  feelsLike: number;
  humidity: number;
  pm25: number | null;
  usAqi: number | null;
  locationLabel: string;
  updatedAt: string;
  isLive: boolean;
}

export interface BridgeSettings {
  haEnabled: boolean;
  useVercelProxy: boolean;
  haBaseUrl: string;
  haToken: string;
  tclEntityId: string;
  weatherLat: string;
  weatherLon: string;
  useBrowserGps: boolean;
}

export const BRIDGE_STORAGE_KEY = 'lofi_home_bridge_settings';

export const DEFAULT_BRIDGE_SETTINGS: BridgeSettings = {
  haEnabled: false,
  useVercelProxy: false,
  haBaseUrl: 'http://homeassistant.local:8123',
  haToken: '',
  tclEntityId: 'climate.tcl_ac',
  weatherLat: '15.2287',
  weatherLon: '104.8564',
  useBrowserGps: true,
};

// ======================================
// =========Code ส่วนของ Wi-Fi Clients Types & Defaults ===============
// ======================================
export type WifiBand = '5g' | 'iot';

export interface WifiClientItem {
  id: string;
  hostname: string;
  ip: string;
  mac: string;
  band: WifiBand;
  signalDbm: number;
  blocked: boolean;
}

export const WIFI_STORAGE_KEY = 'lofi_home_wifi_clients';

export const DEFAULT_WIFI_CLIENTS: WifiClientItem[] = [
  {
    id: 'host-1',
    hostname: 'workstation-pc',
    ip: '192.168.1.10',
    mac: 'A8:A1:59:4D:12:01',
    band: '5g',
    signalDbm: -42,
    blocked: false,
  },
  {
    id: 'host-2',
    hostname: 'macbook-pro-m3',
    ip: '192.168.1.14',
    mac: 'F0:18:98:7C:3B:22',
    band: '5g',
    signalDbm: -48,
    blocked: false,
  },
  {
    id: 'host-3',
    hostname: 'tcl-ac-bedroom',
    ip: '192.168.20.41',
    mac: '34:EA:34:89:C0:11',
    band: 'iot',
    signalDbm: -59,
    blocked: false,
  },
  {
    id: 'host-4',
    hostname: 'esp32-desk-sensor',
    ip: '192.168.20.55',
    mac: '24:6F:28:1A:9E:77',
    band: 'iot',
    signalDbm: -63,
    blocked: false,
  },
  {
    id: 'host-5',
    hostname: 'ipad-desk-companion',
    ip: '192.168.1.25',
    mac: 'BC:D0:74:51:08:9A',
    band: '5g',
    signalDbm: -45,
    blocked: false,
  },
];

// ======================================
// =========Code ส่วนของ Widget Metadata Interface ===============
// ======================================
export interface WidgetDefinition {
  id: WidgetId;
  entityName: string;
  subtitle: string;
  colSpan: WidgetColSpan;
  accentTone: 'sage' | 'amber' | 'rose' | 'lavender';
}

// ======================================
// =========Code ส่วนของ Default Widget Registry ===============
// ======================================
export const WIDGET_REGISTRY: Record<WidgetId, WidgetDefinition> = {
  'env-thermals': {
    id: 'env-thermals',
    entityName: 'env.thermals',
    subtitle: 'Live Weather, Humidity & PM2.5',
    colSpan: 3,
    accentTone: 'sage',
  },
  'ups-power': {
    id: 'ups-power',
    entityName: 'ups.power & dns',
    subtitle: 'Battery, Link & Live WAN Ping',
    colSpan: 3,
    accentTone: 'amber',
  },
  'spotify-connect': {
    id: 'spotify-connect',
    entityName: 'spotify.connect',
    subtitle: 'Lofi Synth & Embed Player',
    colSpan: 6,
    accentTone: 'sage',
  },
  'tcl-climate': {
    id: 'tcl-climate',
    entityName: 'tcl.climate',
    subtitle: 'TCL Wi-Fi Air Conditioner',
    colSpan: 4,
    accentTone: 'lavender',
  },
  'focus-pomodoro': {
    id: 'focus-pomodoro',
    entityName: 'focus.pomodoro',
    subtitle: '25m Timer & Auto Scene',
    colSpan: 4,
    accentTone: 'amber',
  },
  'desk-notes': {
    id: 'desk-notes',
    entityName: 'desk.notes',
    subtitle: 'Synced Quick Scratchpad',
    colSpan: 4,
    accentTone: 'rose',
  },
  'iot-devices': {
    id: 'iot-devices',
    entityName: 'iot.entities',
    subtitle: 'Smart Desk & Room Switches',
    colSpan: 4,
    accentTone: 'sage',
  },
  'network-nodes': {
    id: 'network-nodes',
    entityName: 'network.nodes',
    subtitle: 'WAN Traffic, Proxmox & NAS',
    colSpan: 8,
    accentTone: 'lavender',
  },
  'wifi-clients': {
    id: 'wifi-clients',
    entityName: 'wifi.clients',
    subtitle: 'Connected LAN / WLAN Hosts',
    colSpan: 7,
    accentTone: 'amber',
  },
  'quick-terminal': {
    id: 'quick-terminal',
    entityName: 'cli.terminal',
    subtitle: 'Interactive Desk Shell',
    colSpan: 5,
    accentTone: 'rose',
  },
};

export const DEFAULT_WIDGET_ORDER: WidgetId[] = [
  'env-thermals',
  'ups-power',
  'spotify-connect',
  'tcl-climate',
  'focus-pomodoro',
  'desk-notes',
  'iot-devices',
  'network-nodes',
  'wifi-clients',
  'quick-terminal',
];
