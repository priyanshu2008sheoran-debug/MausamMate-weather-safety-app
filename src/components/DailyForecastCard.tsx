import React from 'react';
import { Calendar, Droplets, Wind } from 'lucide-react';
import { useWeather } from '../context/WeatherContext';
import { WeatherIcon } from './WeatherIcon';
import { interpretWmoCode } from '../services/weatherService';

export const DailyForecastCard: React.FC = () => {
  const { weatherData, isLoading, location } = useWeather();

  if (isLoading || !weatherData) {
    return (
      <section className="custom-card p-5 animate-pulse space-y-2.5">
        <div className="h-5 w-48 rounded surface-subtle mb-4" />
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="h-14 rounded-xl surface-subtle" />
        ))}
      </section>
    );
  }

  const { daily } = weatherData;
  const allMax = Math.max(...daily.map((d) => d.temp_max));
  const allMin = Math.min(...daily.map((d) => d.temp_min));
  const range = Math.max(1, allMax - allMin);

  return (
    <section className="custom-card p-5 shadow-md" aria-label="7-Day forecast">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 shrink-0" style={{ color: 'var(--accent-text)' }} />
          <div>
            <h3 className="text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
              7-Day Meteorological Outlook
            </h3>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Daily highs, lows, and rainfall for {location.name}
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        {daily.map((day) => {
          const wmo = interpretWmoCode(day.weather_code);
          const leftPercent = ((day.temp_min - allMin) / range) * 100;
          const widthPercent = ((day.temp_max - day.temp_min) / range) * 100;

          return (
            <div
              key={day.date}
              className="p-3 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 transition-colors surface-interactive"
              style={{ borderColor: 'var(--border-color)' }}
            >
              {/* Day Name & Weather Condition */}
              <div className="flex items-center gap-3 w-full sm:w-44 shrink-0">
                <WeatherIcon name={wmo.iconName} className="w-6 h-6 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                    {day.dayName}
                  </div>
                  <div className="text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>
                    {day.condition}
                  </div>
                </div>
              </div>

              {/* Rain Probability */}
              <div
                className="flex items-center gap-1.5 text-xs shrink-0 w-28 tabular-nums"
                style={{ color: 'var(--accent-text)' }}
              >
                <Droplets className="w-3.5 h-3.5 shrink-0" />
                <span className="font-semibold">{day.rain_prob}%</span>
                {day.rain_sum > 0 && (
                  <span className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                    ({day.rain_sum}mm)
                  </span>
                )}
              </div>

              {/* Temperature Range Bar */}
              <div className="flex items-center gap-3 w-full sm:flex-1 tabular-nums">
                <span
                  className="text-xs font-mono font-semibold w-9 text-right"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {day.temp_min}°
                </span>

                <div className="flex-1 bg-slate-400/20 rounded-full h-2 relative overflow-hidden">
                  <div
                    className="h-2 rounded-full bg-gradient-to-r from-sky-500 to-amber-500"
                    style={{
                      marginLeft: `${Math.max(0, leftPercent)}%`,
                      width: `${Math.max(12, widthPercent)}%`,
                    }}
                  />
                </div>

                <span
                  className="text-xs font-mono font-bold w-9 text-left"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {day.temp_max}°
                </span>
              </div>

              {/* Wind */}
              <div
                className="hidden md:flex items-center gap-1.5 text-[11px] shrink-0 w-20 justify-end tabular-nums"
                style={{ color: 'var(--text-secondary)' }}
              >
                <Wind className="w-3 h-3 shrink-0" />
                <span>{day.wind_max} km/h</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
