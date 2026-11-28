import React, { useState } from 'react';
import { Clock, Droplets } from 'lucide-react';
import { useWeather } from '../context/WeatherContext';
import { WeatherIcon } from './WeatherIcon';
import { interpretWmoCode } from '../services/weatherService';

function formatLocalHourLabel(isoTime: string, idx: number): string {
  if (idx === 0) return 'Now';
  const match = isoTime.match(/T(\d{2}):(\d{2})/);
  if (match) {
    const h = Number(match[1]);
    const suffix = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    return `${hour12} ${suffix}`;
  }
  return new Date(isoTime).toLocaleTimeString([], { hour: 'numeric' });
}

export const HourlyForecastCard: React.FC = () => {
  const { weatherData, isLoading, location } = useWeather();
  const [filter, setFilter] = useState<'all' | 'rain' | 'wind'>('all');

  if (isLoading || !weatherData) {
    return (
      <section className="custom-card p-5 animate-pulse">
        <div className="h-5 w-48 rounded surface-subtle mb-4" />
        <div className="flex gap-3 overflow-hidden">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="w-24 h-36 rounded-xl surface-subtle shrink-0" />
          ))}
        </div>
      </section>
    );
  }

  const { hourly } = weatherData;
  const displayList = hourly.slice(0, 24);

  return (
    <section id="hourly-forecast-section" className="custom-card p-5 shadow-md" aria-label="Hourly forecast">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 shrink-0" style={{ color: 'var(--accent-text)' }} />
          <div>
            <h3 className="text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
              Hourly Forecast
            </h3>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Next 24 hours in {location.name}
            </p>
          </div>
        </div>

        {/* View Filters */}
        <div
          role="tablist"
          aria-label="Hourly forecast metric filter"
          className="flex items-center gap-1 p-1 rounded-xl border text-xs font-semibold"
          style={{ backgroundColor: 'var(--card-solid)', borderColor: 'var(--border-color)' }}
        >
          {(
            [
              { id: 'all', label: 'Overview' },
              { id: 'rain', label: 'Rain Chance' },
              { id: 'wind', label: 'Wind & Gusts' },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className="px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap"
                style={{
                  backgroundColor: active ? 'var(--btn-primary-bg)' : 'transparent',
                  color: active ? 'var(--btn-primary-text)' : 'var(--text-secondary)',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Horizontal Scrollable Hourly Timeline */}
      <div className="flex gap-2.5 overflow-x-auto pb-2 pt-1 no-scrollbar">
        {displayList.map((hour, idx) => {
          const timeStr = formatLocalHourLabel(hour.time, idx);
          const wmo = interpretWmoCode(hour.weather_code);
          const isHighRain = hour.rain_prob >= 40;
          const isHighWind = hour.wind_gusts >= 35;

          return (
            <div
              key={hour.time}
              className="shrink-0 w-24 sm:w-28 p-3 rounded-xl border flex flex-col items-center justify-between text-center transition-colors"
              style={{
                backgroundColor: isHighRain ? 'var(--badge-bg)' : 'var(--surface-subtle)',
                borderColor: isHighRain
                  ? 'var(--accent-primary)'
                  : isHighWind
                  ? 'rgba(20, 184, 166, 0.45)'
                  : 'var(--border-color)',
              }}
            >
              <span className="text-xs font-semibold tabular-nums" style={{ color: 'var(--text-primary)' }}>
                {timeStr}
              </span>

              <div className="my-2.5">
                <WeatherIcon name={wmo.iconName} className="w-8 h-8" isDay={hour.is_day} />
              </div>

              <div className="text-base font-black font-mono tabular-nums" style={{ color: 'var(--text-primary)' }}>
                {Math.round(hour.temp)}°C
              </div>

              {filter === 'all' && (
                <div
                  className="mt-2 w-full pt-1.5 border-t flex flex-col items-center gap-0.5 tabular-nums"
                  style={{ borderColor: 'var(--border-color)' }}
                >
                  <div className="flex items-center gap-1 text-[11px] font-semibold" style={{ color: 'var(--accent-text)' }}>
                    <Droplets className="w-3 h-3" />
                    <span>{hour.rain_prob}%</span>
                  </div>
                  <div className="text-[10px] font-mono" style={{ color: 'var(--text-secondary)' }}>
                    {hour.wind_speed} km/h
                  </div>
                </div>
              )}

              {filter === 'rain' && (
                <div className="mt-2 w-full pt-1.5 border-t tabular-nums" style={{ borderColor: 'var(--border-color)' }}>
                  <div className="text-xs font-bold font-mono" style={{ color: 'var(--accent-text)' }}>
                    {hour.rain_prob}%
                  </div>
                  <div className="w-full rounded-full h-1.5 mt-1 overflow-hidden surface-subtle">
                    <div
                      className="h-1.5 rounded-full"
                      style={{
                        width: `${Math.min(100, hour.rain_prob)}%`,
                        backgroundColor: 'var(--accent-primary)',
                      }}
                    />
                  </div>
                </div>
              )}

              {filter === 'wind' && (
                <div className="mt-2 w-full pt-1.5 border-t tabular-nums" style={{ borderColor: 'var(--border-color)' }}>
                  <div className="text-xs font-bold text-teal-500 font-mono">{hour.wind_speed} km/h</div>
                  <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                    Gusts {hour.wind_gusts}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
