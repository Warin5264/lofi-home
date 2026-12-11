// ======================================
// =========Code ส่วนของ Import & Coordinate Helper ===============
// ======================================
import type { BridgeSettings, LiveWeatherData } from '../types/dashboard.types';

const resolveCoordinates = (
  settings: BridgeSettings
): Promise<{ lat: number; lon: number; label: string }> => {
  const fallbackLat = Number(settings.weatherLat) || 15.2287;
  const fallbackLon = Number(settings.weatherLon) || 104.8564;

  if (!settings.useBrowserGps || !('geolocation' in navigator)) {
    return Promise.resolve({
      lat: fallbackLat,
      lon: fallbackLon,
      label: `${fallbackLat.toFixed(2)}, ${fallbackLon.toFixed(2)}`,
    });
  }

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          label: `gps ${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)}`,
        });
      },
      () => {
        resolve({
          lat: fallbackLat,
          lon: fallbackLon,
          label: `${fallbackLat.toFixed(2)}, ${fallbackLon.toFixed(2)}`,
        });
      },
      { timeout: 4500, maximumAge: 300000 }
    );
  });
};

// ======================================
// =========Code ส่วนของ Open-Meteo Weather & Air Quality Fetcher ===============
// ======================================
export const fetchLiveWeather = async (
  settings: BridgeSettings
): Promise<LiveWeatherData> => {
  const coords = await resolveCoordinates(settings);

  const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature&timezone=auto`;
  const airUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${coords.lat}&longitude=${coords.lon}&current=pm2_5,us_aqi&timezone=auto`;

  const [weatherRes, airRes] = await Promise.all([
    fetch(weatherUrl),
    fetch(airUrl).catch(() => null),
  ]);

  if (!weatherRes.ok) {
    throw new Error('Weather API unavailable');
  }

  const weatherJson = (await weatherRes.json()) as {
    current?: {
      temperature_2m?: number;
      relative_humidity_2m?: number;
      apparent_temperature?: number;
    };
  };

  let pm25: number | null = null;
  let usAqi: number | null = null;

  if (airRes && airRes.ok) {
    const airJson = (await airRes.json()) as {
      current?: {
        pm2_5?: number;
        us_aqi?: number;
      };
    };
    pm25 =
      typeof airJson.current?.pm2_5 === 'number'
        ? airJson.current.pm2_5
        : null;
    usAqi =
      typeof airJson.current?.us_aqi === 'number'
        ? airJson.current.us_aqi
        : null;
  }

  const nowTime = new Date().toLocaleTimeString('th-TH', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  return {
    temperature: weatherJson.current?.temperature_2m ?? 25.0,
    feelsLike: weatherJson.current?.apparent_temperature ?? 26.0,
    humidity: weatherJson.current?.relative_humidity_2m ?? 55,
    pm25,
    usAqi,
    locationLabel: coords.label,
    updatedAt: nowTime,
    isLive: true,
  };
};
