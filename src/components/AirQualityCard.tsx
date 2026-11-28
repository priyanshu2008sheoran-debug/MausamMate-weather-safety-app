import React from 'react';
import { HeartPulse } from 'lucide-react';
import { useWeather } from '../context/WeatherContext';

export const AirQualityCard: React.FC = () => {
  const { weatherData, isLoading, location } = useWeather();
  const aqiData = weatherData?.airQuality;

  if (isLoading) {
    return (
      <section id="air-quality-section" className="custom-card p-5 animate-pulse space-y-3">
        <div className="h-5 w-44 rounded surface-subtle" />
        <div className="h-20 rounded-xl surface-subtle" />
        <div className="grid grid-cols-2 gap-2.5">
          <div className="h-14 rounded-lg surface-subtle" />
          <div className="h-14 rounded-lg surface-subtle" />
        </div>
      </section>
    );
  }

  if (!aqiData) {
    return (
      <section id="air-quality-section" className="custom-card p-5">
        <div className="flex items-center gap-2 mb-2">
          <HeartPulse className="w-5 h-5 text-rose-500" />
          <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
            Air Quality · {location.name}
          </h3>
        </div>
        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
          Air quality sensor telemetry was not returned by the connected data provider for {location.name}.
        </p>
      </section>
    );
  }

  const { aqi, aqiCategory, pm2_5, pm10, no2, o3 } = aqiData;

  const getAqiAccent = (cat: string) => {
    switch (cat) {
      case 'Good':
        return 'text-emerald-600 dark:text-emerald-400';
      case 'Moderate':
        return 'text-amber-600 dark:text-yellow-400';
      case 'Unhealthy for Sensitive':
        return 'text-orange-600 dark:text-amber-400';
      case 'Unhealthy':
        return 'text-orange-700 dark:text-orange-400';
      default:
        return 'text-rose-600 dark:text-rose-400';
    }
  };

  return (
    <section id="air-quality-section" className="custom-card p-5 shadow-md" aria-label="Air quality dashboard">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2 min-w-0">
          <HeartPulse className="w-5 h-5 text-rose-500 shrink-0" />
          <div className="min-w-0">
            <h3 className="text-base font-bold truncate" style={{ color: 'var(--text-primary)' }}>
              Air Quality · {location.name}
            </h3>
            <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
              US AQI Scale
            </p>
          </div>
        </div>
      </div>

      <div
        className="p-4 rounded-xl border mb-4"
        style={{ backgroundColor: 'var(--surface-subtle)', borderColor: 'var(--border-color)' }}
      >
        <div className="flex items-center gap-4">
          <div
            className="text-4xl font-black font-mono tabular-nums shrink-0"
            style={{ color: 'var(--text-primary)' }}
          >
            {aqi}
          </div>
          <div className="min-w-0">
            <div className={`text-sm font-bold ${getAqiAccent(aqiCategory)}`}>{aqiCategory}</div>
            <div className="text-xs mt-0.5 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {aqi <= 50
                ? 'Air quality is satisfactory with minimal health risk.'
                : aqi <= 100
                ? 'Acceptable quality; sensitive groups should monitor symptoms.'
                : aqi <= 150
                ? 'Sensitive groups should reduce prolonged outdoor exertion.'
                : 'Elevated pollution; limit strenuous outdoor cardio and wear N95 filtration.'}
            </div>
          </div>
        </div>
      </div>

      {/* Particulate Grid */}
      <div className="grid grid-cols-2 gap-2.5 text-xs tabular-nums">
        <div
          className="p-2.5 rounded-xl border"
          style={{ backgroundColor: 'var(--surface-subtle)', borderColor: 'var(--border-color)' }}
        >
          <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
            PM2.5
          </div>
          <div className="text-sm font-bold font-mono mt-0.5" style={{ color: 'var(--text-primary)' }}>
            {pm2_5} <span className="text-[10px] font-normal" style={{ color: 'var(--text-secondary)' }}>µg/m³</span>
          </div>
        </div>
        <div
          className="p-2.5 rounded-xl border"
          style={{ backgroundColor: 'var(--surface-subtle)', borderColor: 'var(--border-color)' }}
        >
          <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
            PM10
          </div>
          <div className="text-sm font-bold font-mono mt-0.5" style={{ color: 'var(--text-primary)' }}>
            {pm10} <span className="text-[10px] font-normal" style={{ color: 'var(--text-secondary)' }}>µg/m³</span>
          </div>
        </div>
        <div
          className="p-2.5 rounded-xl border"
          style={{ backgroundColor: 'var(--surface-subtle)', borderColor: 'var(--border-color)' }}
        >
          <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
            NO₂
          </div>
          <div className="text-sm font-bold font-mono mt-0.5" style={{ color: 'var(--text-primary)' }}>
            {no2} <span className="text-[10px] font-normal" style={{ color: 'var(--text-secondary)' }}>µg/m³</span>
          </div>
        </div>
        <div
          className="p-2.5 rounded-xl border"
          style={{ backgroundColor: 'var(--surface-subtle)', borderColor: 'var(--border-color)' }}
        >
          <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
            Ozone (O₃)
          </div>
          <div className="text-sm font-bold font-mono mt-0.5" style={{ color: 'var(--text-primary)' }}>
            {o3} <span className="text-[10px] font-normal" style={{ color: 'var(--text-secondary)' }}>µg/m³</span>
          </div>
        </div>
      </div>

      <div className="mt-3 text-[11px] text-right" style={{ color: 'var(--text-secondary)' }}>
        Source: {aqiData.source}
      </div>
    </section>
  );
};
