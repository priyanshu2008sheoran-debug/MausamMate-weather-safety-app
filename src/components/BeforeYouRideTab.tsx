import React from 'react';
import {
  Bike,
  Droplets,
  Wind,
  Eye,
  ShieldCheck,
  ArrowRight,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { useWeather } from '../context/WeatherContext';
import { WeatherIcon } from './WeatherIcon';
import { interpretWmoCode } from '../services/weatherService';

function formatHourShort(isoTime: string, idx: number): string {
  if (idx === 0) return 'Now';
  const match = isoTime.match(/T(\d{2}):(\d{2})/);
  if (match) {
    const h = Number(match[1]);
    return `${h % 12 === 0 ? 12 : h % 12} ${h >= 12 ? 'PM' : 'AM'}`;
  }
  return new Date(isoTime).toLocaleTimeString([], { hour: 'numeric' });
}

export const BeforeYouRideTab: React.FC = () => {
  const { weatherData, location, setActiveTab, setDefaultVehicle, isLoading } = useWeather();

  if (isLoading || !weatherData) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto animate-pulse">
        <div className="h-32 rounded-2xl surface-subtle" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 rounded-2xl surface-subtle" />
          ))}
        </div>
      </div>
    );
  }

  const { current, hourly } = weatherData;

  const isWetRoad = current.precipitation > 0 || (hourly[0]?.rain_prob ?? 0) >= 50;
  const wetTractionLoss = isWetRoad
    ? 'Reduced wet-asphalt friction — avoid painted markings and drain grates.'
    : 'Normal dry pavement grip; remain alert for loose gravel or shaded wet patches.';

  const visorFogRisk =
    current.humidity > 85 && current.temp < 22
      ? 'High'
      : current.humidity > 70
      ? 'Moderate'
      : 'Low';

  const crosswindHazard =
    current.wind_gusts > 45
      ? 'High crosswind risk on bridges and elevated expressways.'
      : current.wind_gusts > 30
      ? 'Moderate gusts — maintain firm two-handed handlebar control.'
      : 'Mild winds; standard riding posture applies.';

  const commuteHours = hourly.slice(0, 12);

  const startTripAdvisorForBike = () => {
    setDefaultVehicle('motorcycle');
    setActiveTab('travel-advisor');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Hero Banner */}
      <div className="custom-banner p-6 sm:p-7">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className="w-13 h-13 rounded-2xl border flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--badge-bg)',
                borderColor: 'var(--border-color)',
                color: 'var(--accent-text)',
              }}
            >
              <Bike className="w-7 h-7" />
            </div>
            <div>
              <div className="text-xs font-bold" style={{ color: 'var(--accent-text)' }}>
                Two-Wheeler Commute Weather
              </div>
              <h1 className="text-2xl sm:text-3xl font-black mt-0.5" style={{ color: 'var(--text-primary)' }}>
                Before You Ride: {location.name}
              </h1>
              <p className="text-xs sm:text-sm mt-1 max-w-2xl" style={{ color: 'var(--text-secondary)' }}>
                Real-time asphalt wetness, crosswind gusts, visibility, and hourly rain risk for motorcycle, scooter, and bicycle riders.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={startTripAdvisorForBike}
            className="custom-btn-primary shrink-0 flex items-center gap-2 text-xs sm:text-sm min-h-[42px] whitespace-nowrap"
          >
            <span>Plan Route in Travel Advisor</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 4 Rider Safety Gauges */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="custom-card p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
              Road Surface Grip
            </span>
            <Droplets className="w-4 h-4 text-blue-500" />
          </div>
          <div
            className={`text-base font-extrabold ${
              isWetRoad ? 'text-sky-600 dark:text-sky-400' : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {isWetRoad ? 'Wet / Slippery Risk' : 'Dry Asphalt Expected'}
          </div>
          <p className="text-xs mt-1.5 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {wetTractionLoss}
          </p>
        </div>

        <div className="custom-card p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
              Helmet Visor Fogging
            </span>
            <Eye className="w-4 h-4 text-teal-500" />
          </div>
          <div
            className={`text-base font-extrabold ${
              visorFogRisk === 'High'
                ? 'text-rose-600 dark:text-rose-400'
                : visorFogRisk === 'Moderate'
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {visorFogRisk} Fogging Risk
          </div>
          <p className="text-xs mt-1.5 leading-relaxed tabular-nums" style={{ color: 'var(--text-secondary)' }}>
            Humidity {current.humidity}% · Visibility{' '}
            {current.visibility >= 1000 ? `${(current.visibility / 1000).toFixed(1)} km` : `${current.visibility} m`}.
          </p>
        </div>

        <div className="custom-card p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
              Crosswind Stability
            </span>
            <Wind className="w-4 h-4 text-amber-500" />
          </div>
          <div
            className={`text-base font-extrabold tabular-nums ${
              current.wind_gusts > 35 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {current.wind_gusts} km/h Gusts
          </div>
          <p className="text-xs mt-1.5 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {crosswindHazard}
          </p>
        </div>

        <div className="custom-card p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
              Immediate Rain Chance
            </span>
            <Clock className="w-4 h-4" style={{ color: 'var(--accent-text)' }} />
          </div>
          <div className="text-base font-extrabold tabular-nums" style={{ color: 'var(--accent-text)' }}>
            {hourly[0]?.rain_prob || 0}% right now
          </div>
          <p className="text-xs mt-1.5 leading-relaxed tabular-nums" style={{ color: 'var(--text-secondary)' }}>
            Peak next 4 hrs: {Math.max(...hourly.slice(0, 4).map((h) => h.rain_prob), 0)}% · Updated {current.lastUpdated}.
          </p>
        </div>
      </div>

      {/* 12-Hour Commute Barometer */}
      <div className="custom-card p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5" style={{ color: 'var(--accent-text)' }} />
            <h3 className="text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
              12-Hour Rider Outlook · {location.name}
            </h3>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 tabular-nums">
          {commuteHours.map((hr, idx) => {
            const timeLabel = formatHourShort(hr.time, idx);
            const wmo = interpretWmoCode(hr.weather_code);
            const isRainy = hr.rain_prob >= 35;

            return (
              <div
                key={hr.time}
                className="p-3 rounded-xl border text-center"
                style={{
                  backgroundColor: isRainy ? 'var(--badge-bg)' : 'var(--surface-subtle)',
                  borderColor: isRainy ? 'var(--accent-primary)' : 'var(--border-color)',
                }}
              >
                <div className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  {timeLabel}
                </div>
                <div className="my-2 flex justify-center">
                  <WeatherIcon name={wmo.iconName} className="w-7 h-7" isDay={hr.is_day} />
                </div>
                <div className="text-sm font-bold font-mono" style={{ color: 'var(--text-primary)' }}>
                  {Math.round(hr.temp)}°C
                </div>
                <div
                  className="mt-1 text-[11px] font-semibold flex items-center justify-center gap-1"
                  style={{ color: 'var(--accent-text)' }}
                >
                  <Droplets className="w-3 h-3" />
                  <span>{hr.rain_prob}%</span>
                </div>
                <div className="text-[10px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  Wind {hr.wind_speed} km/h
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Essential Rider Pre-Flight */}
      <div className="custom-card p-5 sm:p-6">
        <h3 className="text-base font-bold mb-3 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <ShieldCheck className="w-5 h-5 text-emerald-500" />
          <span>Quick Two-Wheeler Pre-Ride Check</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs" style={{ color: 'var(--text-secondary)' }}>
          {[
            'Verify tyre tread depth & cold tyre pressure before riding.',
            'Test front and rear brake levers and check brake light activation.',
            'Clean helmet visor with a microfiber cloth and inspect anti-fog seal.',
            'Pack waterproof gear and avoid riding through standing floodwater.',
          ].map((tip, i) => (
            <div
              key={i}
              className="p-3.5 rounded-xl border flex items-start gap-2.5"
              style={{ backgroundColor: 'var(--surface-subtle)', borderColor: 'var(--border-color)' }}
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span style={{ color: 'var(--text-primary)' }}>{tip}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
