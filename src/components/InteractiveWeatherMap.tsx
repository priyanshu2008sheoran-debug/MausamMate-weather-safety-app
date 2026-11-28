import React, { useState, useMemo } from 'react';
import {
  CloudRain,
  Thermometer,
  MapPin,
  Plus,
  Minus,
  LocateFixed,
  Wind,
  Compass,
  Info,
} from 'lucide-react';
import { useWeather } from '../context/WeatherContext';
import { formatLocationSubtitle } from '../types/weather';

type OverlayMode = 'rainfall' | 'temperature';

interface InspectedPoint {
  xPct: number;
  yPct: number;
  lat: number;
  lon: number;
  tempEstimate: number;
  rainEstimate: number;
}

const ZOOM_LEVELS = [
  { scale: 1, spanDeg: 1.8, radiusLabel: '100 km' },
  { scale: 1.35, spanDeg: 1.1, radiusLabel: '60 km' },
  { scale: 1.75, spanDeg: 0.6, radiusLabel: '30 km' },
];

// Deterministic seed from coordinates so stylized cells stay anchored to the selected city
function coordSeed(lat: number, lon: number, salt: number): number {
  const val = Math.sin(lat * 12.9898 + lon * 78.233 + salt * 43.123) * 43758.5453;
  return val - Math.floor(val);
}

function formatCoord(val: number, posChar: string, negChar: string): string {
  return `${Math.abs(val).toFixed(2)}°${val >= 0 ? posChar : negChar}`;
}

function getTempColor(tempC: number): string {
  if (tempC >= 38) return '#ef4444';
  if (tempC >= 32) return '#f97316';
  if (tempC >= 25) return '#f59e0b';
  if (tempC >= 18) return '#22c55e';
  if (tempC >= 10) return '#06b6d4';
  return '#3b82f6';
}

export const InteractiveWeatherMap: React.FC = () => {
  const { location, weatherData, theme, isLoading } = useWeather();
  const [overlay, setOverlay] = useState<OverlayMode>('rainfall');
  const [zoomIdx, setZoomIdx] = useState<number>(1);
  const [inspected, setInspected] = useState<InspectedPoint | null>(null);

  const isLight = theme === 'light';
  const zoomConfig = ZOOM_LEVELS[zoomIdx];

  const currentTemp = weatherData?.current.temp ?? 26;
  const rainProb = weatherData?.hourly[0]?.rain_prob ?? 0;
  const precipitation = weatherData?.current.precipitation ?? 0;
  const windSpeed = weatherData?.current.wind_speed ?? 10;
  const windDir = weatherData?.current.wind_direction ?? 225;
  const tempMin = weatherData?.daily[0]?.temp_min ?? Math.round(currentTemp - 5);
  const tempMax = weatherData?.daily[0]?.temp_max ?? Math.round(currentTemp + 4);

  // Generate deterministic stylized precipitation cells anchored to the selected city's coordinates
  const radarCells = useMemo(() => {
    const baseIntensity = Math.max(0.28, Math.min(1, rainProb / 100 + (precipitation > 0 ? 0.35 : 0)));
    return Array.from({ length: 6 }, (_, i) => {
      const rx = 18 + coordSeed(location.latitude, location.longitude, i + 1) * 64;
      const ry = 20 + coordSeed(location.latitude, location.longitude, i + 11) * 60;
      const radius = 10 + coordSeed(location.latitude, location.longitude, i + 21) * 14;
      const strength = Math.min(1, baseIntensity * (0.55 + coordSeed(location.latitude, location.longitude, i + 31) * 0.6));
      return { id: i, cx: rx, cy: ry, r: radius, strength };
    });
  }, [location.latitude, location.longitude, rainProb, precipitation]);

  // Thermal sector offsets for Temperature Heatmap
  const thermalSectors = useMemo(() => {
    const sectors = [
      { label: 'North Sector', x: 50, y: 20, delta: -1.4 },
      { label: 'East Corridor', x: 78, y: 50, delta: 0.8 },
      { label: 'South Basin', x: 50, y: 80, delta: 1.2 },
      { label: 'West Outskirts', x: 22, y: 50, delta: -0.9 },
    ];
    return sectors.map((s, idx) => {
      const jitter = (coordSeed(location.latitude, location.longitude, idx + 50) - 0.5) * 0.8;
      const est = Math.round((currentTemp + s.delta + jitter) * 10) / 10;
      return { ...s, temp: est, color: getTempColor(est) };
    });
  }, [location.latitude, location.longitude, currentTemp]);

  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(5, Math.min(95, ((e.clientY - rect.top) / rect.height) * 100));

    const latOffset = ((50 - yPct) / 50) * (zoomConfig.spanDeg / 2);
    const lonOffset = ((xPct - 50) / 50) * (zoomConfig.spanDeg / 1.4);

    const pointLat = location.latitude + latOffset;
    const pointLon = location.longitude + lonOffset;

    // Slight smooth gradient from center station
    const distFromCenter = Math.hypot(xPct - 50, yPct - 50) / 50;
    const tempDelta = (0.5 - distFromCenter) * 1.8 + (yPct > 50 ? 0.5 : -0.5);
    const rainDelta = Math.round((coordSeed(pointLat, pointLon, 7) - 0.45) * 24);

    setInspected({
      xPct,
      yPct,
      lat: pointLat,
      lon: pointLon,
      tempEstimate: Math.round((currentTemp + tempDelta) * 10) / 10,
      rainEstimate: Math.max(0, Math.min(100, rainProb + rainDelta)),
    });
  };

  const handleZoomIn = () => setZoomIdx((prev) => Math.min(ZOOM_LEVELS.length - 1, prev + 1));
  const handleZoomOut = () => setZoomIdx((prev) => Math.max(0, prev - 1));
  const handleRecenter = () => {
    setZoomIdx(1);
    setInspected(null);
  };

  const subtitle = formatLocationSubtitle(location);
  const centerTempColor = getTempColor(currentTemp);

  return (
    <section
      id="weather-map-section"
      className="custom-card p-5 sm:p-6 shadow-md"
      aria-label="Interactive Weather Map"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 shrink-0" style={{ color: 'var(--accent-text)' }} />
            <h3 className="text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
              Interactive Weather Map
            </h3>
          </div>
          <p className="text-xs mt-0.5 tabular-nums" style={{ color: 'var(--text-secondary)' }}>
            Centered on {location.name}
            {subtitle ? `, ${subtitle}` : ''} · {formatCoord(location.latitude, 'N', 'S')},{' '}
            {formatCoord(location.longitude, 'E', 'W')} · Visual overlay preview
          </p>
        </div>

        {/* Overlay Mode Toggle Buttons */}
        <div
          role="tablist"
          aria-label="Weather map overlay selector"
          className="inline-flex items-center p-1 rounded-xl border self-start sm:self-auto shrink-0"
          style={{
            backgroundColor: 'var(--card-solid)',
            borderColor: 'var(--border-color)',
          }}
        >
          <button
            type="button"
            role="tab"
            aria-selected={overlay === 'rainfall'}
            onClick={() => setOverlay('rainfall')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0"
            style={{
              backgroundColor: overlay === 'rainfall' ? 'var(--btn-primary-bg)' : 'transparent',
              color: overlay === 'rainfall' ? 'var(--btn-primary-text)' : 'var(--text-secondary)',
            }}
          >
            <CloudRain className="w-3.5 h-3.5 shrink-0" />
            <span>Rainfall Radar</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={overlay === 'temperature'}
            onClick={() => setOverlay('temperature')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0"
            style={{
              backgroundColor: overlay === 'temperature' ? 'var(--btn-primary-bg)' : 'transparent',
              color: overlay === 'temperature' ? 'var(--btn-primary-text)' : 'var(--text-secondary)',
            }}
          >
            <Thermometer className="w-3.5 h-3.5 shrink-0" />
            <span>Temperature Heatmap</span>
          </button>
        </div>
      </div>

      {/* Styled Visual Map Canvas */}
      <div
        onClick={handleMapClick}
        role="application"
        aria-label={`${overlay === 'rainfall' ? 'Rainfall Radar' : 'Temperature Heatmap'} centered on ${location.name}`}
        className="relative w-full h-[300px] sm:h-[360px] rounded-xl border overflow-hidden cursor-crosshair select-none"
        style={{
          borderColor: 'var(--border-color)',
          background: isLight
            ? 'linear-gradient(145deg, #e2ecf7 0%, #edf4fb 50%, #dfeaf5 100%)'
            : 'linear-gradient(145deg, #071326 0%, #0b1d36 52%, #071629 100%)',
        }}
      >
        {/* SVG Cartographic Base + Dynamic Weather Overlay */}
        <svg
          viewBox="0 0 800 400"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full transition-transform duration-300 ease-out"
          style={{ transform: `scale(${zoomConfig.scale})` }}
        >
          <defs>
            {/* Rainfall Radar Radial Gradients */}
            <radialGradient id="rainCellHeavy" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#1d4ed8" stopOpacity="0.82" />
              <stop offset="45%" stopColor="#0ea5e9" stopOpacity="0.55" />
              <stop offset="80%" stopColor="#38bdf8" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="rainCellLight" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#0284c7" stopOpacity="0.55" />
              <stop offset="55%" stopColor="#38bdf8" stopOpacity="0.26" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="radarSweepGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.32" />
            </linearGradient>

            {/* Temperature Heatmap Gradients */}
            <radialGradient id="thermalCore" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor={centerTempColor} stopOpacity="0.62" />
              <stop offset="45%" stopColor={centerTempColor} stopOpacity="0.32" />
              <stop offset="80%" stopColor={getTempColor(tempMin)} stopOpacity="0.16" />
              <stop offset="100%" stopColor={getTempColor(tempMin)} stopOpacity="0" />
            </radialGradient>
            <radialGradient id="thermalWarmPlume" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={getTempColor(tempMax)} stopOpacity="0.48" />
              <stop offset="65%" stopColor={getTempColor(currentTemp)} stopOpacity="0.16" />
              <stop offset="100%" stopColor={getTempColor(currentTemp)} stopOpacity="0" />
            </radialGradient>
            <radialGradient id="thermalCoolPocket" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={getTempColor(tempMin)} stopOpacity="0.45" />
              <stop offset="65%" stopColor={getTempColor(tempMin)} stopOpacity="0.14" />
              <stop offset="100%" stopColor={getTempColor(tempMin)} stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Lat/Lon Graticule Grid */}
          <g stroke={isLight ? 'rgba(15, 23, 42, 0.1)' : 'rgba(148, 163, 184, 0.12)'} strokeWidth="1">
            {[100, 200, 300, 400, 500, 600, 700].map((x) => (
              <line key={`v-${x}`} x1={x} y1="0" x2={x} y2="400" strokeDasharray={x === 400 ? 'none' : '4 4'} />
            ))}
            {[80, 140, 200, 260, 320].map((y) => (
              <line key={`h-${y}`} x1="0" y1={y} x2="800" y2={y} strokeDasharray={y === 200 ? 'none' : '4 4'} />
            ))}
          </g>

          {/* Stylized Topographic Land Contours & Arterial Corridors */}
          <g fill="none" stroke={isLight ? 'rgba(30, 58, 138, 0.16)' : 'rgba(148, 163, 184, 0.18)'}>
            <path d="M -20 290 Q 180 230 390 210 T 820 140" strokeWidth="2" />
            <path d="M 110 -10 Q 250 120 400 200 T 680 410" strokeWidth="1.6" />
            <path d="M 540 -10 Q 470 110 400 200 T 260 410" strokeWidth="1.3" strokeDasharray="6 4" />
            <ellipse cx="400" cy="200" rx="220" ry="125" strokeWidth="1" strokeDasharray="3 5" />
            <ellipse cx="400" cy="200" rx="125" ry="72" strokeWidth="1" strokeDasharray="3 5" />
          </g>

          {/* OVERLAY 1: RAINFALL RADAR */}
          {overlay === 'rainfall' && (
            <g>
              {/* Concentric Doppler Range Rings */}
              <circle cx="400" cy="200" r="65" fill="none" stroke={isLight ? 'rgba(2,132,199,0.28)' : 'rgba(56,189,248,0.24)'} strokeWidth="1" />
              <circle cx="400" cy="200" r="130" fill="none" stroke={isLight ? 'rgba(2,132,199,0.22)' : 'rgba(56,189,248,0.18)'} strokeWidth="1" />
              <circle cx="400" cy="200" r="190" fill="none" stroke={isLight ? 'rgba(2,132,199,0.16)' : 'rgba(56,189,248,0.13)'} strokeWidth="1" />

              {/* Precipitation Radar Cells */}
              {radarCells.map((cell) => (
                <circle
                  key={cell.id}
                  cx={(cell.cx / 100) * 800}
                  cy={(cell.cy / 100) * 400}
                  r={cell.r * 5.2}
                  fill={cell.strength > 0.55 ? 'url(#rainCellHeavy)' : 'url(#rainCellLight)'}
                  opacity={Math.max(0.28, cell.strength)}
                />
              ))}

              {/* Subtle Radar Sweep Cone */}
              <g className="animate-radar-sweep" style={{ transformOrigin: '400px 200px' }}>
                <path
                  d="M 400 200 L 590 200 A 190 190 0 0 0 564 105 Z"
                  fill="url(#radarSweepGrad)"
                />
                <line x1="400" y1="200" x2="590" y2="200" stroke="#38bdf8" strokeWidth="1.5" strokeOpacity="0.6" />
              </g>
            </g>
          )}

          {/* OVERLAY 2: TEMPERATURE HEATMAP */}
          {overlay === 'temperature' && (
            <g>
              {/* Thermal Plumes & Urban Heat Island Core */}
              <ellipse cx="400" cy="200" rx="260" ry="155" fill="url(#thermalCore)" />
              <ellipse cx="555" cy="235" rx="185" ry="110" fill="url(#thermalWarmPlume)" />
              <ellipse cx="220" cy="145" rx="175" ry="105" fill="url(#thermalCoolPocket)" />

              {/* Isotherm Contour Lines */}
              <g fill="none" stroke={centerTempColor} strokeOpacity="0.4" strokeWidth="1.25">
                <ellipse cx="400" cy="200" rx="85" ry="52" strokeDasharray="5 3" />
                <ellipse cx="400" cy="200" rx="165" ry="100" strokeDasharray="6 4" />
                <ellipse cx="400" cy="200" rx="250" ry="145" strokeDasharray="4 6" />
              </g>
            </g>
          )}
        </svg>

        {/* Thermal Sector Labels (Temperature Heatmap mode) */}
        {overlay === 'temperature' && (
          <div className="absolute inset-0 pointer-events-none">
            {thermalSectors.map((sector) => (
              <div
                key={sector.label}
                className="absolute -translate-x-1/2 -translate-y-1/2 px-2 py-1 rounded-md border text-[11px] font-bold tabular-nums shadow-sm"
                style={{
                  left: `${sector.x}%`,
                  top: `${sector.y}%`,
                  backgroundColor: isLight ? 'rgba(255,255,255,0.88)' : 'rgba(15,23,42,0.84)',
                  borderColor: 'var(--border-color)',
                  color: 'var(--text-primary)',
                }}
              >
                <span style={{ color: sector.color }}>{sector.temp}°C</span>
                <span className="hidden sm:inline font-medium ml-1 opacity-75">{sector.label}</span>
              </div>
            ))}
          </div>
        )}

        {/* Center Location Pin */}
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none flex flex-col items-center"
        >
          <div
            className="px-2.5 py-1 rounded-lg border shadow-lg text-xs font-bold whitespace-nowrap flex items-center gap-1.5 mb-1"
            style={{
              backgroundColor: 'var(--card-solid)',
              borderColor: 'var(--accent-primary)',
              color: 'var(--text-primary)',
            }}
          >
            <MapPin className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent-text)' }} />
            <span>{location.name}</span>
            <span className="tabular-nums font-mono" style={{ color: 'var(--accent-text)' }}>
              {overlay === 'rainfall' ? `${rainProb}% rain` : `${Math.round(currentTemp)}°C`}
            </span>
          </div>
          <div
            className="w-3.5 h-3.5 rounded-full border-2 border-white shadow-md"
            style={{ backgroundColor: overlay === 'rainfall' ? '#0ea5e9' : centerTempColor }}
          />
        </div>

        {/* User Clicked Inspection Pin */}
        {inspected && (
          <div
            className="absolute z-20 -translate-x-1/2 -translate-y-full pb-2 pointer-events-none"
            style={{ left: `${inspected.xPct}%`, top: `${inspected.yPct}%` }}
          >
            <div
              className="px-2.5 py-1.5 rounded-lg border shadow-xl text-[11px] whitespace-nowrap"
              style={{
                backgroundColor: 'var(--card-solid)',
                borderColor: 'var(--border-color)',
                color: 'var(--text-primary)',
              }}
            >
              <div className="font-bold tabular-nums">
                {overlay === 'rainfall'
                  ? `Est. Rain Chance: ${inspected.rainEstimate}%`
                  : `Est. Temp: ${inspected.tempEstimate}°C`}
              </div>
              <div className="text-[10px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                {formatCoord(inspected.lat, 'N', 'S')}, {formatCoord(inspected.lon, 'E', 'W')}
              </div>
            </div>
          </div>
        )}

        {/* Top-Left Live Station Telemetry Chip */}
        <div
          className="absolute top-3 left-3 z-20 px-3 py-2 rounded-xl border text-xs pointer-events-none"
          style={{
            backgroundColor: isLight ? 'rgba(255,255,255,0.92)' : 'rgba(15,23,42,0.88)',
            borderColor: 'var(--border-color)',
            color: 'var(--text-primary)',
          }}
        >
          <div className="font-bold flex items-center gap-1.5">
            {overlay === 'rainfall' ? (
              <>
                <CloudRain className="w-3.5 h-3.5 text-sky-500" />
                <span>Rainfall Radar</span>
              </>
            ) : (
              <>
                <Thermometer className="w-3.5 h-3.5 text-amber-500" />
                <span>Temperature Heatmap</span>
              </>
            )}
          </div>
          <div className="text-[11px] mt-0.5 tabular-nums flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
            {overlay === 'rainfall' ? (
              <>
                <span>Now: {precipitation} mm</span>
                <span>·</span>
                <span>Prob: {rainProb}%</span>
                <span className="hidden sm:inline">·</span>
                <span className="hidden sm:inline-flex items-center gap-1">
                  <Wind className="w-3 h-3" /> {windSpeed} km/h ({windDir}°)
                </span>
              </>
            ) : (
              <>
                <span>Current: {currentTemp}°C</span>
                <span>·</span>
                <span>Range: {tempMin}° – {tempMax}°C</span>
              </>
            )}
          </div>
        </div>

        {/* Top-Right Map Zoom & Recenter Controls */}
        <div
          className="absolute top-3 right-3 z-20 flex flex-col gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={handleZoomIn}
            disabled={zoomIdx >= ZOOM_LEVELS.length - 1}
            className="w-9 h-9 rounded-lg border flex items-center justify-center transition-colors disabled:opacity-40"
            style={{
              backgroundColor: 'var(--card-solid)',
              borderColor: 'var(--border-color)',
              color: 'var(--text-primary)',
            }}
            aria-label="Zoom in map"
            title="Zoom in"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={zoomIdx <= 0}
            className="w-9 h-9 rounded-lg border flex items-center justify-center transition-colors disabled:opacity-40"
            style={{
              backgroundColor: 'var(--card-solid)',
              borderColor: 'var(--border-color)',
              color: 'var(--text-primary)',
            }}
            aria-label="Zoom out map"
            title="Zoom out"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleRecenter}
            className="w-9 h-9 rounded-lg border flex items-center justify-center transition-colors"
            style={{
              backgroundColor: 'var(--card-solid)',
              borderColor: 'var(--border-color)',
              color: 'var(--accent-text)',
            }}
            aria-label="Recenter map on selected city"
            title="Recenter on city"
          >
            <LocateFixed className="w-4 h-4" />
          </button>
        </div>

        {/* Bottom Scale Legend & Range Indicator */}
        <div
          className="absolute bottom-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none"
        >
          <div
            className="px-3 py-1.5 rounded-lg border text-[11px] flex items-center gap-2.5"
            style={{
              backgroundColor: isLight ? 'rgba(255,255,255,0.92)' : 'rgba(15,23,42,0.88)',
              borderColor: 'var(--border-color)',
              color: 'var(--text-primary)',
            }}
          >
            {overlay === 'rainfall' ? (
              <>
                <span className="font-semibold">Intensity:</span>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-sky-300" />
                  <span>Light</span>
                  <span className="w-2.5 h-2.5 rounded-sm bg-sky-500 ml-1" />
                  <span>Moderate</span>
                  <span className="w-2.5 h-2.5 rounded-sm bg-blue-700 ml-1" />
                  <span>Heavy</span>
                </div>
              </>
            ) : (
              <>
                <span className="font-semibold">Scale (°C):</span>
                <div className="flex items-center gap-1.5 tabular-nums">
                  <span>10°</span>
                  <div
                    className="w-24 sm:w-32 h-2.5 rounded-full"
                    style={{
                      background:
                        'linear-gradient(90deg, #3b82f6 0%, #06b6d4 25%, #22c55e 50%, #f59e0b 75%, #ef4444 100%)',
                    }}
                  />
                  <span>42°+</span>
                </div>
              </>
            )}
          </div>

          <div
            className="px-2.5 py-1.5 rounded-lg border text-[11px] font-mono tabular-nums"
            style={{
              backgroundColor: isLight ? 'rgba(255,255,255,0.92)' : 'rgba(15,23,42,0.88)',
              borderColor: 'var(--border-color)',
              color: 'var(--text-secondary)',
            }}
          >
            Radius ~{zoomConfig.radiusLabel}
          </div>
        </div>

        {isLoading && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/25 backdrop-blur-[1px]">
            <div
              className="px-4 py-2 rounded-xl border text-xs font-semibold"
              style={{
                backgroundColor: 'var(--card-solid)',
                borderColor: 'var(--border-color)',
                color: 'var(--text-primary)',
              }}
            >
              Updating map for {location.name}...
            </div>
          </div>
        )}
      </div>

      {/* Footer Note */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
        <span className="flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent-text)' }} />
          <span>
            Interactive visual preview centered on live coordinates. Click anywhere on the map to inspect local offset estimates.
          </span>
        </span>
        {inspected && (
          <button
            type="button"
            onClick={() => setInspected(null)}
            className="font-semibold hover:underline"
            style={{ color: 'var(--accent-text)' }}
          >
            Clear pin
          </button>
        )}
      </div>
    </section>
  );
};
