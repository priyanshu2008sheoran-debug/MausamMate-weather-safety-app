export type ThemeMode = 'midnight' | 'ocean' | 'light' | 'sunset';

export type UserProfileType =
  | 'commuter'
  | 'health'
  | 'fitness'
  | 'traveller'
  | 'family'
  | 'farmer'
  | 'beach'
  | 'event';

export type VehicleType =
  | 'motorcycle'
  | 'car'
  | 'suv'
  | 'bicycle'
  | 'auto_rickshaw'
  | 'bus'
  | 'truck';

export type JourneyType = 'city' | 'highway' | 'mountain';

export type RiskLevel = 'Information' | 'Caution' | 'High Risk';

export interface GeoLocation {
  id?: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  country_code?: string;
  admin1?: string; // State or province
  admin2?: string; // District or county
  timezone?: string;
  population?: number;
}

export function getLocationKey(loc: GeoLocation): string {
  if (loc.id) return `id:${loc.id}`;
  const normName = loc.name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
  return `${normName}|${loc.latitude.toFixed(2)}|${loc.longitude.toFixed(2)}`;
}

export function isSameLocation(a: GeoLocation, b: GeoLocation): boolean {
  if (a.id && b.id && a.id === b.id) return true;
  const latDiff = Math.abs(a.latitude - b.latitude);
  const lonDiff = Math.abs(a.longitude - b.longitude);
  if (latDiff < 0.05 && lonDiff < 0.05) return true;
  return getLocationKey(a) === getLocationKey(b);
}

export function formatLocationSubtitle(loc: GeoLocation): string {
  const parts: string[] = [];
  if (loc.admin1 && loc.admin1.toLowerCase() !== loc.name.toLowerCase()) {
    parts.push(loc.admin1);
  }
  if (loc.country) {
    parts.push(loc.country);
  }
  return parts.join(', ');
}

export interface CurrentWeatherData {
  temp: number;
  feels_like: number;
  humidity: number;
  pressure: number;
  wind_speed: number;
  wind_direction: number;
  wind_gusts: number;
  visibility: number; // meters
  cloud_cover: number;
  precipitation: number;
  weather_code: number;
  condition: string;
  condition_description: string;
  is_day: boolean;
  uv_index: number;
  timestamp: string;
  lastUpdated: string;
}

export interface HourlyForecastItem {
  time: string;
  temp: number;
  feels_like: number;
  rain_prob: number;
  precipitation: number;
  weather_code: number;
  condition: string;
  visibility: number;
  wind_speed: number;
  wind_gusts: number;
  uv_index: number;
  is_day: boolean;
}

export interface DailyForecastItem {
  date: string;
  dayName: string;
  weather_code: number;
  condition: string;
  temp_max: number;
  temp_min: number;
  rain_prob: number;
  rain_sum: number;
  wind_max: number;
  uv_max: number;
  sunrise: string;
  sunset: string;
}

export interface AirQualityData {
  aqi: number;
  aqiCategory: 'Good' | 'Moderate' | 'Unhealthy for Sensitive' | 'Unhealthy' | 'Very Unhealthy' | 'Hazardous';
  pm2_5: number;
  pm10: number;
  no2: number;
  so2: number;
  o3: number;
  dust: number;
  source: string;
}

export interface WeatherAlert {
  id: string;
  title: string;
  severity: 'info' | 'yellow' | 'orange' | 'red';
  area: string;
  effectiveTime: string;
  source: string;
  description: string;
  precautions: string[];
}

export interface ChecklistItem {
  id: string;
  label: string;
  checked: boolean;
  category: 'vehicle' | 'gear' | 'safety' | 'documents';
}

export interface TravelAdvisorResult {
  vehicleType: VehicleType;
  journey: {
    originName: string;
    destName: string;
    departureTime: string;
    journeyType: JourneyType;
    equipment: string[];
  };
  riskLevel: RiskLevel;
  riskSummary: string;
  expectedConditions: string;
  vehicleImpact: string;
  preparationAdvice: string[];
  onRoadPrecautions: string[];
  recommendedAction: string;
  checklist: ChecklistItem[];
  originWeather: {
    temp: number;
    condition: string;
    rainProb: number;
    windSpeed: number;
    windGust: number;
    visibility: number;
  };
  destWeather: {
    temp: number;
    condition: string;
    rainProb: number;
    windSpeed: number;
    windGust: number;
    visibility: number;
  };
  timeline: {
    time: string;
    originTemp: number;
    destTemp: number;
    rainProb: number;
    condition: string;
    windSpeed: number;
  }[];
  isAiGenerated: boolean;
  dataSource: string;
  lastUpdated: string;
}

export interface WeatherReportSubmission {
  id: string;
  conditionType: string;
  location: string;
  observationTime: string;
  description: string;
  submittedAt: string;
}
