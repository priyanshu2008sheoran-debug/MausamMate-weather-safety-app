import React from 'react';
import {
  Activity,
  Clock,
  Users,
  Wheat,
  Waves,
} from 'lucide-react';
import { useWeather } from '../context/WeatherContext';

export const ProfileWidgets: React.FC = () => {
  const { weatherData, activeProfile, location } = useWeather();
  if (!weatherData) return null;
  const { current, hourly, daily } = weatherData;

  const comfortableHours = hourly.slice(0, 18).filter((h) => {
    return h.temp <= 30 && h.temp >= 14 && h.rain_prob <= 25 && h.wind_speed <= 25;
  });

  const nextBestHour = comfortableHours[0];
  const formatHour = (iso: string) => {
    const m = iso.match(/T(\d{2}):(\d{2})/);
    if (!m) return iso;
    const hr = Number(m[1]);
    return `${hr % 12 === 0 ? 12 : hr % 12}:00 ${hr >= 12 ? 'PM' : 'AM'}`;
  };

  return (
    <div id="profile-widgets-section" className="space-y-4">
      {/* Fitness / Health Mode: Best Time to Go Outside */}
      {(activeProfile === 'fitness' || activeProfile === 'health' || activeProfile === 'traveller') && (
        <div className="custom-card p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-emerald-500 shrink-0" />
              <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                Best Time to Go Outside
              </h3>
            </div>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              {location.name}
            </span>
          </div>

          <div
            className="p-4 rounded-xl border space-y-2"
            style={{ backgroundColor: 'var(--surface-subtle)', borderColor: 'var(--border-color)' }}
          >
            <div className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              Recommended Outdoor Window
            </div>
            <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {nextBestHour
                ? `Around ${formatHour(nextBestHour.time)} (~${nextBestHour.temp}°C, ${nextBestHour.rain_prob}% rain chance)`
                : 'Early dawn (6:00 AM – 7:30 AM) offers lower thermal discomfort'}
            </div>
            <div className="text-xs tabular-nums" style={{ color: 'var(--text-secondary)' }}>
              Peak UV today: {daily[0]?.uv_max ?? current.uv_index} · Sunrise {daily[0]?.sunrise || '--'} · Sunset {daily[0]?.sunset || '--'}
            </div>
          </div>
        </div>
      )}

      {/* Family & Commuter Mode */}
      {(activeProfile === 'family' || activeProfile === 'commuter') && (
        <div className="custom-card p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 shrink-0" style={{ color: 'var(--accent-text)' }} />
              <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                Commute & School Windows
              </h3>
            </div>
            <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {location.name}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 text-xs">
            <div
              className="p-3 rounded-xl border"
              style={{ backgroundColor: 'var(--surface-subtle)', borderColor: 'var(--border-color)' }}
            >
              <div className="font-bold mb-1 flex items-center gap-1.5" style={{ color: 'var(--accent-text)' }}>
                <Clock className="w-3.5 h-3.5" />
                <span>Next Commute Hour</span>
              </div>
              <div className="tabular-nums" style={{ color: 'var(--text-primary)' }}>
                Expected ~{hourly[1]?.temp ?? current.temp}°C · Rain chance: {hourly[1]?.rain_prob ?? 0}%
              </div>
              <div className="text-[11px] mt-1" style={{ color: 'var(--text-secondary)' }}>
                {(hourly[1]?.rain_prob ?? 0) > 30
                  ? 'Pack rain protection before leaving.'
                  : 'Dry conditions expected for the upcoming commute window.'}
              </div>
            </div>

            <div
              className="p-3 rounded-xl border"
              style={{ backgroundColor: 'var(--surface-subtle)', borderColor: 'var(--border-color)' }}
            >
              <div className="font-bold text-amber-600 dark:text-amber-400 mb-1 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                <span>Afternoon Peak</span>
              </div>
              <div className="tabular-nums" style={{ color: 'var(--text-primary)' }}>
                High ~{daily[0]?.temp_max ?? current.temp}°C · UV max: {daily[0]?.uv_max ?? current.uv_index}
              </div>
              <div className="text-[11px] mt-1" style={{ color: 'var(--text-secondary)' }}>
                Keep drinking water handy during afternoon return commutes.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Agriculture / Event Mode */}
      {(activeProfile === 'farmer' || activeProfile === 'event') && (
        <div className="custom-card p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Wheat className="w-5 h-5 text-amber-500 shrink-0" />
              <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                Rainfall & Outdoor Field Outlook
              </h3>
            </div>
            <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {location.name}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5 text-xs tabular-nums">
            <div
              className="p-3 rounded-xl border flex items-center justify-between"
              style={{ backgroundColor: 'var(--surface-subtle)', borderColor: 'var(--border-color)' }}
            >
              <span style={{ color: 'var(--text-secondary)' }}>7-Day Cumulative Rain Forecast</span>
              <span className="font-bold font-mono" style={{ color: 'var(--accent-text)' }}>
                {daily.reduce((sum, d) => sum + d.rain_sum, 0).toFixed(1)} mm
              </span>
            </div>

            <div
              className="p-3 rounded-xl border flex items-center justify-between"
              style={{ backgroundColor: 'var(--surface-subtle)', borderColor: 'var(--border-color)' }}
            >
              <span style={{ color: 'var(--text-secondary)' }}>Wind Spraying Conditions</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                {current.wind_speed < 15 && current.precipitation === 0 ? 'Favorable' : 'Drift Risk'}
              </span>
            </div>

            <div
              className="p-3 rounded-xl border flex items-center justify-between"
              style={{ backgroundColor: 'var(--surface-subtle)', borderColor: 'var(--border-color)' }}
            >
              <span style={{ color: 'var(--text-secondary)' }}>Overnight Frost Risk</span>
              <span className="font-bold" style={{ color: 'var(--text-primary)' }}>
                {daily[0]?.temp_min !== undefined && daily[0].temp_min <= 3 ? 'Frost Watch' : `Low (Min ${daily[0]?.temp_min ?? '--'}°C)`}
              </span>
            </div>
          </div>
          <p className="text-[11px] mt-2.5" style={{ color: 'var(--text-secondary)' }}>
            Note: Forecast rainfall is distinct from measured soil moisture, which requires a dedicated local soil sensor.
          </p>
        </div>
      )}

      {/* Beach & Marine Mode */}
      {activeProfile === 'beach' && (
        <div className="custom-card p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Waves className="w-5 h-5 text-cyan-500 shrink-0" />
              <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                Coastal Wind & Daylight
              </h3>
            </div>
            <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {location.name}
            </span>
          </div>

          <div className="space-y-2.5 text-xs tabular-nums">
            <div
              className="p-3 rounded-xl border"
              style={{ backgroundColor: 'var(--surface-subtle)', borderColor: 'var(--border-color)' }}
            >
              <div style={{ color: 'var(--text-secondary)' }}>Surface Wind & Gusts</div>
              <div className="text-sm font-bold mt-0.5" style={{ color: 'var(--accent-text)' }}>
                {current.wind_speed} km/h (Gusts {current.wind_gusts} km/h)
              </div>
            </div>
            <div
              className="p-3 rounded-xl border"
              style={{ backgroundColor: 'var(--surface-subtle)', borderColor: 'var(--border-color)' }}
            >
              <div style={{ color: 'var(--text-secondary)' }}>Daylight Window</div>
              <div className="text-sm font-bold mt-0.5 text-amber-600 dark:text-amber-400">
                Sunset {daily[0]?.sunset || '--'} · Peak UV {daily[0]?.uv_max ?? current.uv_index}
              </div>
            </div>
            <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
              Tide timings and wave-height buoys require a dedicated coastal marine telemetry provider; never judge surf safety from wind forecasts alone.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
