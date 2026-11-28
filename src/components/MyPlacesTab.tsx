import React, { useState, useEffect } from 'react';
import {
  Bookmark,
  MapPin,
  Plus,
  Trash2,
  Loader2,
  ArrowRight,
  BookmarkPlus,
} from 'lucide-react';
import { useWeather } from '../context/WeatherContext';
import {
  GeoLocation,
  formatLocationSubtitle,
  getLocationKey,
  isSameLocation,
} from '../types/weather';
import { fetchCompleteWeather } from '../services/weatherService';
import { CitySearchInput } from './CitySearchInput';

interface CityPreviewCardProps {
  loc: GeoLocation;
  isCurrent: boolean;
  onSelect: () => void;
  onRemove: () => void;
}

const CityPreviewCard: React.FC<CityPreviewCardProps> = ({ loc, isCurrent, onSelect, onRemove }) => {
  const [data, setData] = useState<{ temp: number; condition: string; rainProb: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [fetchFailed, setFetchFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setFetchFailed(false);

    fetchCompleteWeather(loc, { signal: controller.signal })
      .then((payload) => {
        if (!controller.signal.aborted) {
          setData({
            temp: Math.round(payload.current.temp),
            condition: payload.current.condition,
            rainProb: payload.hourly[0]?.rain_prob || 0,
          });
          setLoading(false);
        }
      })
      .catch((err) => {
        if (err?.name === 'AbortError') return;
        if (!controller.signal.aborted) {
          setFetchFailed(true);
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [loc.latitude, loc.longitude]);

  const subtitle = formatLocationSubtitle(loc);

  return (
    <div
      className="p-5 rounded-2xl border transition-all flex flex-col justify-between"
      style={{
        backgroundColor: isCurrent ? 'var(--badge-bg)' : 'var(--card-solid)',
        borderColor: isCurrent ? 'var(--accent-primary)' : 'var(--border-color)',
      }}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <MapPin
              className="w-4 h-4 shrink-0"
              style={{ color: isCurrent ? 'var(--accent-text)' : 'var(--text-secondary)' }}
            />
            <h4 className="text-base font-bold truncate" style={{ color: 'var(--text-primary)' }}>
              {loc.name}
            </h4>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isCurrent && (
              <span className="text-[11px] font-bold" style={{ color: 'var(--accent-text)' }}>
                Active
              </span>
            )}
            <button
              type="button"
              onClick={onRemove}
              aria-label={`Remove ${loc.name}`}
              className="p-1.5 rounded-lg hover:bg-rose-500/15 hover:text-rose-500 transition-colors"
              style={{ color: 'var(--text-secondary)' }}
              title="Remove location"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="text-xs mt-0.5 ml-6 truncate" style={{ color: 'var(--text-secondary)' }}>
          {subtitle || `${loc.latitude.toFixed(2)}°, ${loc.longitude.toFixed(2)}°`}
        </div>
      </div>

      <div
        className="mt-4 pt-3 border-t flex items-end justify-between gap-2"
        style={{ borderColor: 'var(--border-color)' }}
      >
        {loading ? (
          <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Loading...</span>
          </div>
        ) : data && !fetchFailed ? (
          <div className="min-w-0">
            <div className="text-2xl font-black font-mono tabular-nums" style={{ color: 'var(--text-primary)' }}>
              {data.temp}°C
            </div>
            <div className="text-xs mt-0.5 truncate tabular-nums" style={{ color: 'var(--text-secondary)' }}>
              {data.condition} · Rain {data.rainProb}%
            </div>
          </div>
        ) : (
          <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Forecast unavailable
          </div>
        )}

        <button
          type="button"
          onClick={onSelect}
          className="custom-btn-secondary text-xs flex items-center gap-1.5 shrink-0 min-h-[38px]"
          style={{ color: 'var(--accent-text)' }}
        >
          <span>{isCurrent ? 'Open Home' : 'Select City'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export const MyPlacesTab: React.FC = () => {
  const {
    savedLocations,
    saveLocation,
    removeSavedLocation,
    isLocationSaved,
    location,
    setLocation,
    setActiveTab,
  } = useWeather();

  const currentAlreadySaved = isLocationSaved(location);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="custom-banner p-6 sm:p-7">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold" style={{ color: 'var(--accent-text)' }}>
              Multi-City Weather Tracker
            </div>
            <h1 className="text-2xl sm:text-3xl font-black mt-0.5" style={{ color: 'var(--text-primary)' }}>
              My Places & Saved Locations
            </h1>
            <p className="text-xs sm:text-sm mt-1 max-w-2xl" style={{ color: 'var(--text-secondary)' }}>
              Currently viewing <strong>{location.name}</strong>. Save cities below to switch between them in one click.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {!currentAlreadySaved && (
              <button
                type="button"
                onClick={() => saveLocation(location)}
                className="custom-btn-primary text-xs flex items-center gap-1.5 min-h-[40px]"
              >
                <BookmarkPlus className="w-4 h-4" />
                <span>Save {location.name}</span>
              </button>
            )}
            <span className="text-xs font-semibold tabular-nums" style={{ color: 'var(--text-secondary)' }}>
              {savedLocations.length} saved
            </span>
          </div>
        </div>
      </div>

      {/* Add New Place Search Box */}
      <div className="custom-card p-5">
        <div className="text-xs font-bold mb-2.5 flex items-center gap-1.5" style={{ color: 'var(--accent-text)' }}>
          <Plus className="w-4 h-4" />
          <span>Add a City to My Places</span>
        </div>

        <div className="max-w-md">
          <CitySearchInput
            clearOnSelect
            onSelect={(loc) => saveLocation(loc)}
            actionLabel="+ Save"
            isMarked={isLocationSaved}
            placeholder="Search any genuine city (e.g. Gurugram, Jaipur, London)..."
            ariaLabel="Search city to add to saved places"
          />
        </div>
      </div>

      {/* Grid of Saved Places */}
      {savedLocations.length === 0 ? (
        <div className="custom-card p-12 text-center">
          <Bookmark className="w-12 h-12 opacity-40 mx-auto mb-3" style={{ color: 'var(--accent-text)' }} />
          <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
            No Saved Locations Yet
          </h3>
          <p className="text-xs mt-1 max-w-sm mx-auto" style={{ color: 'var(--text-secondary)' }}>
            Search for a city above to start tracking its live forecast and alerts.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {savedLocations.map((loc) => {
            const isCurrent = isSameLocation(loc, location);
            return (
              <CityPreviewCard
                key={getLocationKey(loc)}
                loc={loc}
                isCurrent={isCurrent}
                onSelect={() => {
                  setLocation(loc);
                  setActiveTab('home');
                }}
                onRemove={() => removeSavedLocation(loc)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};
