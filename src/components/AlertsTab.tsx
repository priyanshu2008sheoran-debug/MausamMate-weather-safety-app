import React from 'react';
import {
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  Info,
  Clock,
  MapPin,
  CheckCircle2,
} from 'lucide-react';
import { useWeather } from '../context/WeatherContext';
import { WeatherAlert } from '../types/weather';

export const AlertsTab: React.FC = () => {
  const { weatherData, location, isLoading } = useWeather();
  const alerts: WeatherAlert[] = weatherData?.alerts || [];

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto animate-pulse">
        <div className="h-32 rounded-2xl surface-subtle" />
        <div className="h-44 rounded-2xl surface-subtle" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="custom-banner p-6 sm:p-7">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold text-amber-600 dark:text-amber-400">
              Meteorological Safety Bulletins
            </div>
            <h1 className="text-2xl sm:text-3xl font-black mt-0.5" style={{ color: 'var(--text-primary)' }}>
              Weather Alerts: {location.name}
            </h1>
            <p className="text-xs sm:text-sm mt-1 max-w-2xl" style={{ color: 'var(--text-secondary)' }}>
              Threshold-based advisories aligned with the India Meteorological Department (IMD) 4-stage color protocol.
            </p>
          </div>

          <div
            className={`text-xs font-bold flex items-center gap-2 shrink-0 ${
              alerts.length > 0
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {alerts.length > 0 ? (
              <>
                <AlertTriangle className="w-4 h-4" />
                <span>
                  {alerts.length} Active Alert{alerts.length > 1 ? 's' : ''}
                </span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>No Severe Alerts Returned</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* IMD 4-Stage Color Code Reference */}
      <div className="custom-card p-5">
        <h3 className="text-xs font-bold mb-3 flex items-center gap-2" style={{ color: 'var(--accent-text)' }}>
          <Info className="w-4 h-4" />
          <span>IMD Weather Warning Color Reference</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
          <div className="p-3 rounded-xl border border-emerald-500/35 bg-emerald-500/10">
            <div className="font-bold text-emerald-700 dark:text-emerald-400">Green (No Warning)</div>
            <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              No severe atmospheric warning active.
            </div>
          </div>
          <div className="p-3 rounded-xl border border-yellow-500/35 bg-yellow-500/10">
            <div className="font-bold text-amber-700 dark:text-yellow-400">Yellow (Watch)</div>
            <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              Be updated. Shifting weather or moderate hazards.
            </div>
          </div>
          <div className="p-3 rounded-xl border border-orange-500/35 bg-orange-500/10">
            <div className="font-bold text-orange-700 dark:text-orange-400">Orange (Alert)</div>
            <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              Be prepared. Thunderstorms, squalls, or extreme heat.
            </div>
          </div>
          <div className="p-3 rounded-xl border border-rose-500/35 bg-rose-500/10">
            <div className="font-bold text-rose-700 dark:text-rose-400">Red (Warning)</div>
            <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              Take action. High-impact hazard to travel and safety.
            </div>
          </div>
        </div>
      </div>

      {/* Active Alerts List */}
      {alerts.length === 0 ? (
        <div className="custom-card p-10 text-center">
          <ShieldCheck className="w-12 h-12 text-emerald-500 mx-auto mb-3 opacity-80" />
          <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
            No Severe Alerts Returned for {location.name}
          </h3>
          <p className="text-xs mt-1.5 max-w-md mx-auto leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            No thunderstorm, dense fog, heatwave, or gale-wind advisories were triggered by the connected Open-Meteo telemetry. Always check official local bulletins before long journeys.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {alerts.map((alert) => {
            const isRed = alert.severity === 'red';
            const isOrange = alert.severity === 'orange';

            return (
              <div
                key={alert.id}
                className="custom-card p-6 border"
                style={{
                  borderColor: isRed
                    ? 'rgba(244, 63, 94, 0.5)'
                    : isOrange
                    ? 'rgba(249, 115, 22, 0.5)'
                    : 'rgba(234, 179, 8, 0.5)',
                }}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-xs font-extrabold uppercase ${
                        isRed
                          ? 'text-rose-600 dark:text-rose-400'
                          : isOrange
                          ? 'text-orange-600 dark:text-orange-400'
                          : 'text-amber-600 dark:text-yellow-400'
                      }`}
                    >
                      {alert.severity} Alert ·
                    </span>
                    <h3 className="text-base sm:text-lg font-black" style={{ color: 'var(--text-primary)' }}>
                      {alert.title}
                    </h3>
                  </div>

                  <span className="text-xs flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                    <Clock className="w-3.5 h-3.5" />
                    <span>{alert.effectiveTime}</span>
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs mb-3" style={{ color: 'var(--text-secondary)' }}>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" style={{ color: 'var(--accent-text)' }} />
                    Area: {alert.area}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Source: {alert.source}</span>
                </div>

                <p className="text-xs sm:text-sm leading-relaxed mb-4" style={{ color: 'var(--text-primary)' }}>
                  {alert.description}
                </p>

                {alert.precautions.length > 0 && (
                  <div
                    className="p-4 rounded-xl border"
                    style={{ backgroundColor: 'var(--surface-subtle)', borderColor: 'var(--border-color)' }}
                  >
                    <div
                      className="text-xs font-bold mb-2 flex items-center gap-1.5"
                      style={{ color: 'var(--accent-text)' }}
                    >
                      <ShieldAlert className="w-3.5 h-3.5" />
                      <span>Recommended Precautions</span>
                    </div>
                    <ul className="space-y-1.5">
                      {alert.precautions.map((prec, i) => (
                        <li key={i} className="text-xs flex items-start gap-2" style={{ color: 'var(--text-primary)' }}>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{prec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
