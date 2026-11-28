import React from 'react';
import {
  Wind,
  Droplets,
  Eye,
  Gauge,
  Sun,
  CloudRain,
  ArrowUp,
  ArrowDown,
  RefreshCw,
  Clock,
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
} from 'lucide-react';
import { useWeather } from '../context/WeatherContext';
import { WeatherIcon } from './WeatherIcon';
import { interpretWmoCode } from '../services/weatherService';
import { formatLocationSubtitle } from '../types/weather';

export const CurrentWeatherCard: React.FC = () => {
  const {
    weatherData,
    isLoading,
    isRefreshing,
    refreshWeather,
    location,
    setActiveTab,
    isLocationSaved,
    saveLocation,
    removeSavedLocation,
  } = useWeather();

  if (isLoading || !weatherData) {
    return (
      <div className="custom-card p-6 animate-pulse">
        <div className="h-6 w-40 rounded mb-4 surface-subtle" />
        <div className="h-16 w-52 rounded mb-6 surface-subtle" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-16 rounded-xl surface-subtle" />
          ))}
        </div>
      </div>
    );
  }

  const { current, daily, alerts } = weatherData;
  const today = daily[0];
  const wmo = interpretWmoCode(current.weather_code);
  const saved = isLocationSaved(location);
  const subtitle = formatLocationSubtitle(location);

  const handleToggleSave = () => {
    if (saved) {
      removeSavedLocation(location);
    } else {
      saveLocation(location);
    }
  };

  return (
    <section className="custom-card p-5 sm:p-6 relative overflow-hidden shadow-md" aria-label="Current weather conditions">
      {/* Top row: Location & Controls */}
      <div
        className="flex flex-wrap items-start sm:items-center justify-between gap-3 border-b pb-4"
        style={{ borderColor: 'var(--border-color)' }}
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <h1 className="text-xl sm:text-2xl font-black tracking-tight" style={{ color: 'var(--text-primary)' }}>
              {location.name}
            </h1>
            {subtitle && (
              <span className="text-xs sm:text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
                {subtitle}
              </span>
            )}
          </div>
          <p className="text-xs mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 tabular-nums" style={{ color: 'var(--text-secondary)' }}>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 shrink-0" />
              Updated {current.lastUpdated}
            </span>
            <span aria-hidden="true">·</span>
            <span>Open-Meteo Live Telemetry</span>
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {alerts.length > 0 && (
            <button
              type="button"
              onClick={() => setActiveTab('alerts')}
              className="flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl text-xs font-bold border border-amber-500/40 bg-amber-500/15 text-amber-600 dark:text-amber-300 hover:bg-amber-500/25 transition-colors whitespace-nowrap"
            >
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span>
                {alerts.length} Active Alert{alerts.length > 1 ? 's' : ''}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={handleToggleSave}
            aria-pressed={saved}
            className="flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap"
            style={{
              backgroundColor: saved ? 'var(--badge-bg)' : 'var(--card-solid)',
              borderColor: saved ? 'var(--accent-primary)' : 'var(--border-color)',
              color: saved ? 'var(--accent-text)' : 'var(--text-primary)',
            }}
            title={saved ? 'Remove from My Places' : 'Save city to My Places'}
          >
            {saved ? (
              <BookmarkCheck className="w-4 h-4 shrink-0" />
            ) : (
              <Bookmark className="w-4 h-4 shrink-0" />
            )}
            <span className="hidden sm:inline">{saved ? 'Saved' : 'Save City'}</span>
          </button>

          <button
            type="button"
            onClick={() => refreshWeather()}
            disabled={isRefreshing}
            className="p-2.5 min-h-[38px] min-w-[38px] rounded-xl border transition-colors flex items-center justify-center disabled:opacity-60"
            style={{
              backgroundColor: 'var(--card-solid)',
              borderColor: 'var(--border-color)',
              color: 'var(--text-primary)',
            }}
            aria-label="Refresh live weather data"
            title="Refresh live weather data"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Temperature Display */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 py-6">
        <div className="flex items-center gap-5 sm:gap-7">
          <div
            className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--badge-bg)',
              borderColor: 'var(--border-color)',
            }}
          >
            <WeatherIcon name={wmo.iconName} className="w-12 h-12 sm:w-14 sm:h-14" isDay={current.is_day} />
          </div>

          <div>
            <div className="flex items-baseline gap-1.5">
              <span
                className="text-5xl sm:text-6xl font-black tracking-tight font-mono tabular-nums"
                style={{ color: 'var(--text-primary)' }}
              >
                {Math.round(current.temp)}°
              </span>
              <span className="text-xl sm:text-2xl font-semibold" style={{ color: 'var(--text-secondary)' }}>
                C
              </span>
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                {current.condition}
              </span>
              <span aria-hidden="true" style={{ color: 'var(--text-secondary)' }}>·</span>
              <span className="text-xs sm:text-sm font-medium tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                Feels like {Math.round(current.feels_like)}°C
              </span>
            </div>

            <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              {current.condition_description}
            </p>
          </div>
        </div>

        {/* Today's High/Low & Sun Times */}
        <div
          className="flex flex-row md:flex-col items-center md:items-end justify-between w-full md:w-auto gap-3 p-3.5 rounded-xl border tabular-nums"
          style={{ backgroundColor: 'var(--surface-subtle)', borderColor: 'var(--border-color)' }}
        >
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 text-xs font-bold text-rose-500 dark:text-rose-400">
              <ArrowUp className="w-3.5 h-3.5" />
              <span>High {today ? `${today.temp_max}°C` : '--'}</span>
            </div>
            <div className="flex items-center gap-1 text-xs font-bold text-sky-600 dark:text-sky-400">
              <ArrowDown className="w-3.5 h-3.5" />
              <span>Low {today ? `${today.temp_min}°C` : '--'}</span>
            </div>
          </div>

          <div className="text-xs flex items-center gap-3 font-medium" style={{ color: 'var(--text-secondary)' }}>
            <span>Sunrise {today?.sunrise || '--'}</span>
            <span>·</span>
            <span>Sunset {today?.sunset || '--'}</span>
          </div>
        </div>
      </div>

      {/* Atmospheric Telemetry Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2">
        <div
          className="p-3 rounded-xl border flex items-center gap-3"
          style={{ backgroundColor: 'var(--surface-subtle)', borderColor: 'var(--border-color)' }}
        >
          <Wind className="w-5 h-5 text-teal-500 shrink-0" />
          <div className="min-w-0">
            <div className="text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>
              Wind & Gusts
            </div>
            <div className="text-xs font-bold font-mono tabular-nums" style={{ color: 'var(--text-primary)' }}>
              {current.wind_speed} <span className="text-[10px] font-normal">km/h</span>
            </div>
            <div className="text-[10px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
              Gusts: {current.wind_gusts} km/h
            </div>
          </div>
        </div>

        <div
          className="p-3 rounded-xl border flex items-center gap-3"
          style={{ backgroundColor: 'var(--surface-subtle)', borderColor: 'var(--border-color)' }}
        >
          <Droplets className="w-5 h-5 text-blue-500 shrink-0" />
          <div className="min-w-0">
            <div className="text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>
              Humidity
            </div>
            <div className="text-xs font-bold font-mono tabular-nums" style={{ color: 'var(--text-primary)' }}>
              {current.humidity}%
            </div>
            <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
              {current.humidity > 70 ? 'High moisture' : current.humidity < 30 ? 'Dry air' : 'Comfortable'}
            </div>
          </div>
        </div>

        <div
          className="p-3 rounded-xl border flex items-center gap-3"
          style={{ backgroundColor: 'var(--surface-subtle)', borderColor: 'var(--border-color)' }}
        >
          <Eye className="w-5 h-5 text-emerald-500 shrink-0" />
          <div className="min-w-0">
            <div className="text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>
              Visibility
            </div>
            <div className="text-xs font-bold font-mono tabular-nums" style={{ color: 'var(--text-primary)' }}>
              {current.visibility >= 1000
                ? `${(current.visibility / 1000).toFixed(1)} km`
                : `${current.visibility} m`}
            </div>
            <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
              {current.visibility < 1500 ? 'Foggy / Low' : 'Clear range'}
            </div>
          </div>
        </div>

        <div
          className="p-3 rounded-xl border flex items-center gap-3"
          style={{ backgroundColor: 'var(--surface-subtle)', borderColor: 'var(--border-color)' }}
        >
          <CloudRain className="w-5 h-5 text-sky-500 shrink-0" />
          <div className="min-w-0">
            <div className="text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>
              Precipitation
            </div>
            <div className="text-xs font-bold font-mono tabular-nums" style={{ color: 'var(--text-primary)' }}>
              {current.precipitation} <span className="text-[10px] font-normal">mm</span>
            </div>
            <div className="text-[10px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
              {today ? `${today.rain_prob}% today` : 'Low chance'}
            </div>
          </div>
        </div>

        <div
          className="p-3 rounded-xl border flex items-center gap-3"
          style={{ backgroundColor: 'var(--surface-subtle)', borderColor: 'var(--border-color)' }}
        >
          <Sun className="w-5 h-5 text-amber-500 shrink-0" />
          <div className="min-w-0">
            <div className="text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>
              UV Index
            </div>
            <div className="text-xs font-bold font-mono tabular-nums" style={{ color: 'var(--text-primary)' }}>
              {current.uv_index} <span className="text-[10px] font-normal">/ 11</span>
            </div>
            <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
              {current.uv_index > 7 ? 'Very High' : current.uv_index > 4 ? 'Moderate' : 'Low exposure'}
            </div>
          </div>
        </div>

        <div
          className="p-3 rounded-xl border flex items-center gap-3"
          style={{ backgroundColor: 'var(--surface-subtle)', borderColor: 'var(--border-color)' }}
        >
          <Gauge className="w-5 h-5 text-indigo-500 shrink-0" />
          <div className="min-w-0">
            <div className="text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>
              Pressure
            </div>
            <div className="text-xs font-bold font-mono tabular-nums" style={{ color: 'var(--text-primary)' }}>
              {current.pressure} <span className="text-[10px] font-normal">hPa</span>
            </div>
            <div className="text-[10px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
              {current.cloud_cover}% cloud cover
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
