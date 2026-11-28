import {
  AirQualityData,
  CurrentWeatherData,
  DailyForecastItem,
  GeoLocation,
  HourlyForecastItem,
  WeatherAlert,
} from '../types/weather';

// WMO Weather Interpretation
export function interpretWmoCode(code: number): {
  condition: string;
  description: string;
  iconName: string;
  isPrecipitation: boolean;
  isSevere: boolean;
} {
  switch (code) {
    case 0:
      return { condition: 'Clear Sky', description: 'Sunny and clear conditions', iconName: 'Sun', isPrecipitation: false, isSevere: false };
    case 1:
      return { condition: 'Mainly Clear', description: 'Mostly sunny with occasional clouds', iconName: 'SunMedium', isPrecipitation: false, isSevere: false };
    case 2:
      return { condition: 'Partly Cloudy', description: 'Scattered clouds and pleasant', iconName: 'CloudSun', isPrecipitation: false, isSevere: false };
    case 3:
      return { condition: 'Overcast', description: 'Thick persistent cloud cover', iconName: 'Cloud', isPrecipitation: false, isSevere: false };
    case 45:
      return { condition: 'Fog', description: 'Dense fog reducing visibility', iconName: 'CloudFog', isPrecipitation: false, isSevere: true };
    case 48:
      return { condition: 'Freezing Fog', description: 'Depositing rime fog on surfaces', iconName: 'CloudFog', isPrecipitation: false, isSevere: true };
    case 51:
      return { condition: 'Light Drizzle', description: 'Intermittent fine light drizzle', iconName: 'CloudDrizzle', isPrecipitation: true, isSevere: false };
    case 53:
      return { condition: 'Moderate Drizzle', description: 'Steady drizzle on roads', iconName: 'CloudDrizzle', isPrecipitation: true, isSevere: false };
    case 55:
      return { condition: 'Dense Drizzle', description: 'Heavy drizzle reducing road grip', iconName: 'CloudDrizzle', isPrecipitation: true, isSevere: false };
    case 56:
    case 57:
      return { condition: 'Freezing Drizzle', description: 'Freezing drizzle causing ice glaze', iconName: 'CloudSnow', isPrecipitation: true, isSevere: true };
    case 61:
      return { condition: 'Slight Rain', description: 'Gentle passing rainfall', iconName: 'CloudRain', isPrecipitation: true, isSevere: false };
    case 63:
      return { condition: 'Moderate Rain', description: 'Consistent rainfall and wet asphalt', iconName: 'CloudRain', isPrecipitation: true, isSevere: false };
    case 65:
      return { condition: 'Heavy Rain', description: 'Torrential downpour with standing water', iconName: 'CloudRainWind', isPrecipitation: true, isSevere: true };
    case 66:
    case 67:
      return { condition: 'Freezing Rain', description: 'Hazardous freezing rain forming black ice', iconName: 'CloudSnow', isPrecipitation: true, isSevere: true };
    case 71:
      return { condition: 'Slight Snowfall', description: 'Light flurries falling', iconName: 'Snowflake', isPrecipitation: true, isSevere: false };
    case 73:
      return { condition: 'Moderate Snow', description: 'Steady accumulating snowfall', iconName: 'Snowflake', isPrecipitation: true, isSevere: true };
    case 75:
      return { condition: 'Heavy Snowfall', description: 'Intense snow with poor road traction', iconName: 'Snowflake', isPrecipitation: true, isSevere: true };
    case 77:
      return { condition: 'Snow Grains', description: 'Small frozen ice grains', iconName: 'Snowflake', isPrecipitation: true, isSevere: false };
    case 80:
      return { condition: 'Light Showers', description: 'Brief scattered passing rain showers', iconName: 'CloudRain', isPrecipitation: true, isSevere: false };
    case 81:
      return { condition: 'Moderate Showers', description: 'Brisk rain showers with wind gusts', iconName: 'CloudRain', isPrecipitation: true, isSevere: false };
    case 82:
      return { condition: 'Violent Showers', description: 'Sudden high-intensity downpour', iconName: 'CloudRainWind', isPrecipitation: true, isSevere: true };
    case 85:
    case 86:
      return { condition: 'Snow Showers', description: 'Sudden snow showers and drifting powder', iconName: 'Snowflake', isPrecipitation: true, isSevere: true };
    case 95:
      return { condition: 'Thunderstorm', description: 'Thunder, lightning strikes and squalls', iconName: 'CloudLightning', isPrecipitation: true, isSevere: true };
    case 96:
    case 99:
      return { condition: 'Severe Thunderstorm & Hail', description: 'Damaging hail and dangerous gusts', iconName: 'CloudLightning', isPrecipitation: true, isSevere: true };
    default:
      return { condition: 'Fair', description: 'Stable atmospheric conditions', iconName: 'Sun', isPrecipitation: false, isSevere: false };
  }
}

// In-memory response cache (5 minutes TTL)
const cache = new Map<string, { data: any; expiresAt: number }>();

function getCached<T>(key: string): T | null {
  const item = cache.get(key);
  if (!item) return null;
  if (Date.now() > item.expiresAt) {
    cache.delete(key);
    return null;
  }
  return item.data as T;
}

function setCache(key: string, data: any, ttlSeconds = 300) {
  cache.set(key, { data, expiresAt: Date.now() + ttlSeconds * 1000 });
}

// Common Indian & global city spelling aliases so former/alternate names always resolve to the real city
const CITY_ALIASES: Record<string, string> = {
  gurgaon: 'Gurugram',
  bangalore: 'Bengaluru',
  bombay: 'Mumbai',
  calcutta: 'Kolkata',
  madras: 'Chennai',
  allahabad: 'Prayagraj',
  poona: 'Pune',
  baroda: 'Vadodara',
  cochin: 'Kochi',
  trivandrum: 'Thiruvananthapuram',
  benares: 'Varanasi',
  banaras: 'Varanasi',
  simla: 'Shimla',
  pondicherry: 'Puducherry',
  mysore: 'Mysuru',
  mangalore: 'Mangaluru',
  cawnpore: 'Kanpur',
  vizag: 'Visakhapatnam',
  calicut: 'Kozhikode',
  gauhati: 'Guwahati',
  panjim: 'Panaji',
  belgaum: 'Belagavi',
  hubli: 'Hubballi',
  dilli: 'Delhi',
};

function normalizeText(value?: string): string {
  return (value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getFeatureRank(featureCode?: string): number {
  switch (featureCode) {
    case 'PPLC': // Capital of a country
      return 6;
    case 'PPLA': // Seat of a first-order administrative division
      return 5;
    case 'PPLA2': // Seat of a second-order administrative division
      return 4;
    case 'PPLA3':
      return 3;
    case 'PPLA4':
      return 2;
    case 'PPL':
      return 1;
    default:
      return 0;
  }
}

async function fetchOpenMeteoGeocode(query: string, signal?: AbortSignal): Promise<any[]> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    query
  )}&count=15&language=en&format=json`;
  const res = await fetch(url, { signal });
  if (!res.ok) {
    throw new Error(`Geocoding service returned HTTP ${res.status}`);
  }
  const data = await res.json();
  return Array.isArray(data.results) ? data.results : [];
}

// Genuine city search using Open-Meteo Geocoding API with strict deduplication & relevance ranking
export async function searchLocations(
  query: string,
  signal?: AbortSignal
): Promise<GeoLocation[]> {
  const trimmed = query.trim();
  if (!trimmed || trimmed.length < 2) return [];

  const normQuery = normalizeText(trimmed);
  if (!normQuery) return [];

  const cacheKey = `geo_v2_${normQuery}`;
  const cached = getCached<GeoLocation[]>(cacheKey);
  if (cached) return cached;

  // Check if query matches or starts with a known alias (e.g., "gurgao" -> "Gurugram")
  const matchedAliases = new Set<string>();
  for (const [alias, canonical] of Object.entries(CITY_ALIASES)) {
    if (normQuery === alias || (normQuery.length >= 4 && alias.startsWith(normQuery))) {
      matchedAliases.add(canonical);
    }
  }

  // Also fetch "New Delhi" when searching "delhi" so both Delhi and New Delhi appear cleanly
  if (normQuery === 'delhi') {
    matchedAliases.add('New Delhi');
  }

  const queriesToRun = [trimmed, ...Array.from(matchedAliases)];
  const rawResponses = await Promise.all(
    queriesToRun.map((q) => fetchOpenMeteoGeocode(q, signal).catch((err) => {
      if (err?.name === 'AbortError') throw err;
      return [];
    }))
  );

  const combinedRaw = rawResponses.flat();
  if (combinedRaw.length === 0) {
    setCache(cacheKey, [], 60);
    return [];
  }

  const allowedSearchTerms = [normQuery, ...Array.from(matchedAliases).map((a) => normalizeText(a))];

  // Score and filter out unrelated noise (e.g., "Radnor, Ohio" when searching "Delhi")
  interface ScoredRaw {
    raw: any;
    normName: string;
    normAdmin1: string;
    normCountry: string;
    score: number;
  }

  const scored: ScoredRaw[] = [];
  for (const r of combinedRaw) {
    if (!r || typeof r.name !== 'string' || typeof r.latitude !== 'number' || typeof r.longitude !== 'number') {
      continue;
    }

    const normName = normalizeText(r.name);
    const normAdmin1 = normalizeText(r.admin1);
    const normCountry = normalizeText(r.country);

    // Must meaningfully match the city name or an alias
    const exactMatch = allowedSearchTerms.some((t) => normName === t);
    const startsWithMatch = allowedSearchTerms.some((t) => normName.startsWith(t));
    const includesMatch = allowedSearchTerms.some((t) => normName.includes(t) || t.includes(normName));

    if (!exactMatch && !startsWithMatch && !includesMatch) {
      continue;
    }

    const featureRank = getFeatureRank(r.feature_code);
    const pop = typeof r.population === 'number' ? r.population : 0;
    const popScore = pop > 0 ? Math.log10(pop + 1) * 12 : 0;
    const isIndia = r.country_code === 'IN' || normCountry === 'india';

    let score = 0;
    if (exactMatch) score += 120;
    else if (startsWithMatch) score += 80;
    else score += 30;

    score += featureRank * 18;
    score += popScore;
    if (isIndia) score += 16;

    // Penalize tiny unnamed/unpopulated hamlets when better matches exist
    if (pop === 0 && featureRank <= 1) {
      score -= 25;
    }

    scored.push({ raw: r, normName, normAdmin1, normCountry, score });
  }

  // Sort best candidates first before deduplication so we always retain the highest-ranking authentic city
  scored.sort((a, b) => b.score - a.score);

  const seenIds = new Set<number>();
  const seenRegionKeys = new Set<string>();
  const deduped: GeoLocation[] = [];

  for (const item of scored) {
    const { raw, normName, normAdmin1, normCountry } = item;

    if (typeof raw.id === 'number' && seenIds.has(raw.id)) {
      continue;
    }

    // Prevent identical "City, State, Country" duplicates (e.g., 7 villages named Gurgaon in Uttar Pradesh)
    const regionKey = `${normName}|${normAdmin1}|${normCountry}`;
    if (seenRegionKeys.has(regionKey)) {
      continue;
    }

    // Prevent near-identical spatial duplicates with the same normalized name (~16km radius)
    const isSpatialDuplicate = deduped.some(
      (existing) =>
        normalizeText(existing.name) === normName &&
        Math.abs(existing.latitude - raw.latitude) < 0.15 &&
        Math.abs(existing.longitude - raw.longitude) < 0.15
    );
    if (isSpatialDuplicate) {
      continue;
    }

    if (typeof raw.id === 'number') seenIds.add(raw.id);
    seenRegionKeys.add(regionKey);

    deduped.push({
      id: raw.id,
      name: raw.name,
      latitude: raw.latitude,
      longitude: raw.longitude,
      country: raw.country,
      country_code: raw.country_code,
      admin1: raw.admin1,
      admin2: raw.admin2,
      timezone: raw.timezone,
      population: raw.population,
    });

    if (deduped.length >= 8) break;
  }

  setCache(cacheKey, deduped, 3600);
  return deduped;
}

// Reverse geocode GPS coordinates into a real city name when available
export async function reverseGeocodeLocation(
  latitude: number,
  longitude: number
): Promise<GeoLocation> {
  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      const cityName = data.city || data.locality || data.principalSubdivision;
      if (cityName) {
        return {
          name: cityName,
          latitude,
          longitude,
          admin1: data.principalSubdivision || undefined,
          country: data.countryName || undefined,
          country_code: data.countryCode || undefined,
        };
      }
    }
  } catch (err) {
    console.warn('Reverse geocode fallback to coordinates:', err);
  }

  return {
    name: `${latitude.toFixed(2)}°${latitude >= 0 ? 'N' : 'S'}, ${Math.abs(longitude).toFixed(2)}°${longitude >= 0 ? 'E' : 'W'}`,
    latitude,
    longitude,
    country: 'GPS Coordinates',
  };
}

export interface CompleteWeatherPayload {
  current: CurrentWeatherData;
  hourly: HourlyForecastItem[];
  daily: DailyForecastItem[];
  airQuality: AirQualityData | null;
  alerts: WeatherAlert[];
  location: GeoLocation;
}

// Fetch complete weather (current, hourly, daily, air quality)
export async function fetchCompleteWeather(
  location: GeoLocation,
  options?: { forceRefresh?: boolean; signal?: AbortSignal }
): Promise<CompleteWeatherPayload> {
  const { latitude, longitude } = location;
  const cacheKey = `weather_${latitude.toFixed(3)}_${longitude.toFixed(3)}`;

  if (!options?.forceRefresh) {
    const cached = getCached<CompleteWeatherPayload>(cacheKey);
    if (cached) {
      return { ...cached, location };
    }
  }

  const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m,visibility&hourly=temperature_2m,relative_humidity_2m,dew_point_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,visibility,wind_speed_10m,wind_gusts_10m,uv_index,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max&timezone=auto`;

  const weatherRes = await fetch(weatherUrl, { signal: options?.signal });
  if (!weatherRes.ok) {
    throw new Error(`Weather service returned HTTP ${weatherRes.status}`);
  }
  const weatherJson = await weatherRes.json();

  // Fetch Air Quality in parallel-safe manner
  let airQuality: AirQualityData | null = null;
  try {
    const aqiUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=us_aqi,pm10,pm2_5,nitrogen_dioxide,sulphur_dioxide,ozone,dust&timezone=auto`;
    const aqiRes = await fetch(aqiUrl, { signal: options?.signal });
    if (aqiRes.ok) {
      const aqiJson = await aqiRes.json();
      const currAqi = aqiJson.current;
      if (currAqi && currAqi.us_aqi !== undefined && currAqi.us_aqi !== null) {
        const aqiVal = Math.round(currAqi.us_aqi);
        let cat: AirQualityData['aqiCategory'] = 'Good';
        if (aqiVal > 300) cat = 'Hazardous';
        else if (aqiVal > 200) cat = 'Very Unhealthy';
        else if (aqiVal > 150) cat = 'Unhealthy';
        else if (aqiVal > 100) cat = 'Unhealthy for Sensitive';
        else if (aqiVal > 50) cat = 'Moderate';

        airQuality = {
          aqi: aqiVal,
          aqiCategory: cat,
          pm2_5: Math.round((currAqi.pm2_5 || 0) * 10) / 10,
          pm10: Math.round((currAqi.pm10 || 0) * 10) / 10,
          no2: Math.round((currAqi.nitrogen_dioxide || 0) * 10) / 10,
          so2: Math.round((currAqi.sulphur_dioxide || 0) * 10) / 10,
          o3: Math.round((currAqi.ozone || 0) * 10) / 10,
          dust: Math.round((currAqi.dust || 0) * 10) / 10,
          source: 'Open-Meteo CAMS Atmospheric Service',
        };
      }
    }
  } catch (e: any) {
    if (e?.name === 'AbortError') throw e;
    console.warn('AQI fetch skipped or failed:', e);
  }

  // Parse Current
  const c = weatherJson.current;
  const interp = interpretWmoCode(c.weather_code);
  const now = new Date();
  const current: CurrentWeatherData = {
    temp: Math.round(c.temperature_2m * 10) / 10,
    feels_like: Math.round(c.apparent_temperature * 10) / 10,
    humidity: Math.round(c.relative_humidity_2m),
    pressure: Math.round(c.pressure_msl || c.surface_pressure || 1013),
    wind_speed: Math.round(c.wind_speed_10m * 10) / 10,
    wind_direction: Math.round(c.wind_direction_10m),
    wind_gusts: Math.round(c.wind_gusts_10m * 10) / 10,
    visibility: Math.round(c.visibility ?? 10000),
    cloud_cover: Math.round(c.cloud_cover ?? 0),
    precipitation: Math.round((c.precipitation || 0) * 10) / 10,
    weather_code: c.weather_code,
    condition: interp.condition,
    condition_description: interp.description,
    is_day: Boolean(c.is_day),
    uv_index: 0,
    timestamp: c.time,
    lastUpdated: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };

  // Hourly parsing aligned to the city's actual local hour from Open-Meteo's current.time
  const h = weatherJson.hourly;
  const hourly: HourlyForecastItem[] = [];
  const times: string[] = h.time || [];

  let startIdx = 0;
  const localCurrentHourPrefix = typeof c.time === 'string' ? c.time.slice(0, 13) : '';
  if (localCurrentHourPrefix) {
    const foundIdx = times.findIndex((t) => t.startsWith(localCurrentHourPrefix));
    if (foundIdx >= 0) {
      startIdx = foundIdx;
    }
  }

  if (h.uv_index && h.uv_index[startIdx] !== undefined && h.uv_index[startIdx] !== null) {
    current.uv_index = Math.round(h.uv_index[startIdx] * 10) / 10;
  }

  for (let i = startIdx; i < Math.min(startIdx + 24, times.length); i++) {
    const code = h.weather_code[i];
    const wInfo = interpretWmoCode(code);
    hourly.push({
      time: times[i],
      temp: Math.round(h.temperature_2m[i]),
      feels_like: Math.round(h.apparent_temperature[i]),
      rain_prob: Math.round(h.precipitation_probability[i] || 0),
      precipitation: Math.round((h.precipitation[i] || 0) * 10) / 10,
      weather_code: code,
      condition: wInfo.condition,
      visibility: Math.round(h.visibility?.[i] ?? 10000),
      wind_speed: Math.round(h.wind_speed_10m[i] || 0),
      wind_gusts: Math.round(h.wind_gusts_10m?.[i] || 0),
      uv_index: Math.round((h.uv_index?.[i] || 0) * 10) / 10,
      is_day: Boolean(h.is_day?.[i]),
    });
  }

  // Daily parsing (7 days)
  const d = weatherJson.daily;
  const daily: DailyForecastItem[] = [];
  const dTimes: string[] = d.time || [];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  for (let i = 0; i < Math.min(7, dTimes.length); i++) {
    const [year, month, dayNum] = dTimes[i].split('-').map(Number);
    const dateObj = new Date(year, (month || 1) - 1, dayNum || 1);
    const code = d.weather_code[i];
    const wInfo = interpretWmoCode(code);

    daily.push({
      date: dTimes[i],
      dayName: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : dayNames[dateObj.getDay()],
      weather_code: code,
      condition: wInfo.condition,
      temp_max: Math.round(d.temperature_2m_max[i]),
      temp_min: Math.round(d.temperature_2m_min[i]),
      rain_prob: Math.round(d.precipitation_probability_max[i] || 0),
      rain_sum: Math.round((d.precipitation_sum[i] || 0) * 10) / 10,
      wind_max: Math.round(d.wind_speed_10m_max[i] || 0),
      uv_max: Math.round(d.uv_index_max?.[i] || 0),
      sunrise: d.sunrise[i]?.slice(11, 16) || '--:--',
      sunset: d.sunset[i]?.slice(11, 16) || '--:--',
    });
  }

  // Synthesize IMD-Aligned Weather Alerts based on verified physical thresholds
  const alerts: WeatherAlert[] = [];

  if (current.weather_code >= 95 || hourly.slice(0, 12).some((hr) => hr.weather_code >= 95)) {
    alerts.push({
      id: 'alert_thunderstorm',
      title: 'Thunderstorm & Lightning Warning',
      severity: 'orange',
      area: `${location.name} & adjoining districts`,
      effectiveTime: 'Valid next 6–12 hours',
      source: 'Mausam IMD Severe Weather Index (derived from Open-Meteo)',
      description: 'Atmospheric instability with lightning activity, sudden wind squalls, and heavy localized showers.',
      precautions: [
        'Do not take shelter under solitary trees or tin sheds.',
        'Two-wheelers: Stop in a sheltered permanent building until lightning subsides.',
        'Unplug sensitive electronic devices and avoid waterlogged streets.',
      ],
    });
  }

  if (current.visibility < 1500 || hourly.slice(0, 8).some((hr) => hr.visibility < 1500)) {
    const isVeryDense = current.visibility < 500;
    alerts.push({
      id: 'alert_fog',
      title: isVeryDense ? 'Dense Fog Red Warning' : 'Moderate Fog Travel Alert',
      severity: isVeryDense ? 'red' : 'yellow',
      area: `${location.name} metro corridor`,
      effectiveTime: 'Peak during early morning / late night hours',
      source: 'IMD National Highway Visibility Monitor (derived from Open-Meteo)',
      description: `Visibility dropped to ~${current.visibility}m. Significant impact on highway commuting and low-beam transit.`,
      precautions: [
        'Drive strictly on low-beam headlights with fog lamps activated.',
        'Maintain a 5-second minimum following distance on expressways.',
        'Listen for approaching vehicles at blind road junctions.',
      ],
    });
  }

  if (current.temp >= 38 || daily[0]?.temp_max >= 38) {
    const isSevere = current.temp >= 42 || daily[0]?.temp_max >= 42;
    alerts.push({
      id: 'alert_heat',
      title: isSevere ? 'Severe Heatwave Alert (Orange)' : 'High Heat Advisory (Yellow)',
      severity: isSevere ? 'orange' : 'yellow',
      area: `${location.name} region`,
      effectiveTime: '11:00 AM to 4:00 PM peak window',
      source: 'IMD Heat Action Protocol (derived from Open-Meteo)',
      description: `Daytime temperatures reaching ${daily[0]?.temp_max || current.temp}°C with high thermal discomfort index.`,
      precautions: [
        'Avoid prolonged outdoor exertion between 12:00 PM and 3:30 PM.',
        'Riders: Wear ventilated gear and carry saline water/electrolytes.',
        'Check vehicle tyre pressure cold; asphalt heat raises psi.',
      ],
    });
  }

  if (current.wind_gusts > 45 || hourly.slice(0, 8).some((hr) => hr.wind_gusts > 45)) {
    const peakGust = Math.max(current.wind_gusts, ...hourly.slice(0, 8).map((hr) => hr.wind_gusts));
    alerts.push({
      id: 'alert_wind',
      title: 'Strong Surface Winds & Gust Advisory',
      severity: 'yellow',
      area: `${location.name} & exposed flyovers`,
      effectiveTime: 'Valid through today',
      source: 'Regional Surface Wind Monitor (derived from Open-Meteo)',
      description: `Sustained winds with gusts clocking up to ${Math.round(peakGust)} km/h.`,
      precautions: [
        'Motorcycle & bicycle riders: Watch for lateral crosswinds on bridges and open bypasses.',
        'Avoid parking under large overhanging branches or old billboards.',
      ],
    });
  }

  const payload: CompleteWeatherPayload = {
    current,
    hourly,
    daily,
    airQuality,
    alerts,
    location,
  };

  setCache(cacheKey, payload, 300);
  return payload;
}
