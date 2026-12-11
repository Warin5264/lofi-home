// ======================================
// =========Code ส่วนของ Import & Request Helper ===============
// ======================================
import type {
  BridgeSettings,
  TclAcMode,
  TclClimateState,
} from '../types/dashboard.types';

const callHomeAssistant = async (
  settings: BridgeSettings,
  path: string,
  method: 'GET' | 'POST' = 'GET',
  payload?: Record<string, unknown>
): Promise<unknown> => {
  const cleanBase = settings.haBaseUrl.replace(/\/+$/, '');

  if (settings.useVercelProxy) {
    const res = await fetch('/api/ha-proxy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        baseUrl: cleanBase,
        token: settings.haToken,
        path,
        method,
        payload,
      }),
    });
    if (!res.ok) throw new Error(`HA Proxy HTTP ${res.status}`);
    return res.json();
  }

  const res = await fetch(`${cleanBase}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${settings.haToken}`,
      'Content-Type': 'application/json',
    },
    body: method !== 'GET' && payload ? JSON.stringify(payload) : undefined,
  });

  if (!res.ok) throw new Error(`HA HTTP ${res.status}`);
  return res.json();
};

// ======================================
// =========Code ส่วนของ State Mapper & Climate Service Calls ===============
// ======================================
const mapHvacToMode = (hvacState: string): TclAcMode => {
  if (hvacState === 'dry') return 'dry';
  if (hvacState === 'fan_only') return 'fan';
  if (hvacState === 'auto' || hvacState === 'heat_cool') return 'eco';
  return 'cool';
};

const mapModeToHvac = (mode: TclAcMode): string => {
  if (mode === 'dry') return 'dry';
  if (mode === 'fan') return 'fan_only';
  if (mode === 'eco') return 'auto';
  return 'cool';
};

export const fetchHaClimateState = async (
  settings: BridgeSettings,
  fallback: TclClimateState
): Promise<TclClimateState> => {
  const data = (await callHomeAssistant(
    settings,
    `/api/states/${settings.tclEntityId}`,
    'GET'
  )) as {
    state?: string;
    attributes?: {
      temperature?: number;
      current_temperature?: number;
    };
  };

  const rawState = data.state || 'off';
  const isOn = rawState !== 'off' && rawState !== 'unavailable';

  return {
    ...fallback,
    isOn,
    mode: isOn ? mapHvacToMode(rawState) : fallback.mode,
    temp:
      typeof data.attributes?.temperature === 'number'
        ? Math.round(data.attributes.temperature)
        : fallback.temp,
    roomTemp:
      typeof data.attributes?.current_temperature === 'number'
        ? data.attributes.current_temperature
        : fallback.roomTemp,
  };
};

export const sendHaClimatePower = async (
  settings: BridgeSettings,
  turnOn: boolean,
  mode: TclAcMode
): Promise<void> => {
  if (!turnOn) {
    await callHomeAssistant(settings, '/api/services/climate/turn_off', 'POST', {
      entity_id: settings.tclEntityId,
    });
    return;
  }

  await callHomeAssistant(
    settings,
    '/api/services/climate/set_hvac_mode',
    'POST',
    {
      entity_id: settings.tclEntityId,
      hvac_mode: mapModeToHvac(mode),
    }
  );
};

export const sendHaClimateTemp = async (
  settings: BridgeSettings,
  temperature: number
): Promise<void> => {
  await callHomeAssistant(
    settings,
    '/api/services/climate/set_temperature',
    'POST',
    {
      entity_id: settings.tclEntityId,
      temperature,
    }
  );
};

export const sendHaClimateMode = async (
  settings: BridgeSettings,
  mode: TclAcMode
): Promise<void> => {
  await callHomeAssistant(
    settings,
    '/api/services/climate/set_hvac_mode',
    'POST',
    {
      entity_id: settings.tclEntityId,
      hvac_mode: mapModeToHvac(mode),
    }
  );
};

export const testHaConnection = async (
  settings: BridgeSettings
): Promise<{ ok: boolean; detail: string }> => {
  try {
    const data = (await callHomeAssistant(
      settings,
      `/api/states/${settings.tclEntityId}`,
      'GET'
    )) as {
      state?: string;
      attributes?: { current_temperature?: number; friendly_name?: string };
    };
    const name = data.attributes?.friendly_name || settings.tclEntityId;
    const room =
      typeof data.attributes?.current_temperature === 'number'
        ? ` • ห้อง ${data.attributes.current_temperature}°C`
        : '';
    return {
      ok: true,
      detail: `เชื่อมต่อสำเร็จ: ${name} (${data.state}${room})`,
    };
  } catch (err) {
    return {
      ok: false,
      detail:
        err instanceof Error ? err.message : 'ไม่สามารถเชื่อมต่อ Home Assistant ได้',
    };
  }
};
