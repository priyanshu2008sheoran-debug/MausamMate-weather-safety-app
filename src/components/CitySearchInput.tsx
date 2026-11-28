import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  MapPin,
  Loader2,
  X,
  Navigation as NavIcon,
  AlertCircle,
  Check,
} from 'lucide-react';
import { GeoLocation, formatLocationSubtitle, getLocationKey } from '../types/weather';
import { searchLocations } from '../services/weatherService';

interface CitySearchInputProps {
  /** Currently selected location (if provided, displayed in the input when not actively typing) */
  selectedLocation?: GeoLocation | null;
  /** Called immediately when the user picks a genuine city from the results */
  onSelect: (location: GeoLocation) => void;
  /** Optional handler to use browser GPS location */
  onUseCurrentLocation?: () => Promise<void> | void;
  /** Input placeholder text */
  placeholder?: string;
  /** Optional custom left icon */
  icon?: 'search' | 'pin' | 'compass';
  /** Clear input after selection (useful for "Add City" or header quick search) */
  clearOnSelect?: boolean;
  /** Auto focus input on mount */
  autoFocus?: boolean;
  /** Optional callback when user cancels/closes */
  onClose?: () => void;
  /** Action badge label on the right of each result (e.g. "+ Add") */
  actionLabel?: string;
  /** Check if a location is already selected/saved */
  isMarked?: (loc: GeoLocation) => boolean;
  /** Accessible label */
  ariaLabel?: string;
}

export const CitySearchInput: React.FC<CitySearchInputProps> = ({
  selectedLocation,
  onSelect,
  onUseCurrentLocation,
  placeholder = 'Search city (e.g. Gurugram, Delhi, Mumbai)...',
  icon = 'search',
  clearOnSelect = false,
  autoFocus = false,
  onClose,
  actionLabel,
  isMarked,
  ariaLabel = 'Search city',
}) => {
  const formatSelectedDisplay = (loc?: GeoLocation | null) => {
    if (!loc) return '';
    const sub = formatLocationSubtitle(loc);
    return sub ? `${loc.name}, ${sub}` : loc.name;
  };

  const [inputValue, setInputValue] = useState<string>(() =>
    clearOnSelect ? '' : formatSelectedDisplay(selectedLocation)
  );
  const [isTyping, setIsTyping] = useState(false);
  const [isOpen, setIsOpen] = useState(autoFocus);
  const [results, setResults] = useState<GeoLocation[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
  const [isLocating, setIsLocating] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Sync displayed text whenever external selectedLocation changes (e.g., global city switched to Gurugram)
  useEffect(() => {
    if (!clearOnSelect && !isTyping) {
      setInputValue(formatSelectedDisplay(selectedLocation));
    }
  }, [selectedLocation?.latitude, selectedLocation?.longitude, selectedLocation?.name, clearOnSelect, isTyping]);

  // Autofocus if requested
  useEffect(() => {
    if (autoFocus) {
      inputRef.current?.focus();
    }
  }, [autoFocus]);

  // Close dropdown on click outside
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setIsTyping(false);
        setHighlightedIndex(-1);
        if (!clearOnSelect) {
          setInputValue(formatSelectedDisplay(selectedLocation));
        }
        onClose?.();
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [selectedLocation, clearOnSelect, onClose]);

  // Live debounced search with AbortController
  useEffect(() => {
    if (!isTyping) return;

    const trimmed = inputValue.trim();
    if (trimmed.length < 2) {
      abortRef.current?.abort();
      setResults([]);
      setIsLoading(false);
      setHasSearched(false);
      setSearchError(null);
      setHighlightedIndex(-1);
      return;
    }

    setIsLoading(true);
    setSearchError(null);

    const timer = setTimeout(async () => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const fetched = await searchLocations(trimmed, controller.signal);
        if (!controller.signal.aborted) {
          setResults(fetched);
          setHasSearched(true);
          setHighlightedIndex(fetched.length > 0 ? 0 : -1);
          setIsLoading(false);
        }
      } catch (err: any) {
        if (err?.name === 'AbortError') return;
        if (!controller.signal.aborted) {
          setSearchError('Unable to reach city search service. Please try again.');
          setResults([]);
          setHasSearched(true);
          setIsLoading(false);
        }
      }
    }, 220);

    return () => {
      clearTimeout(timer);
    };
  }, [inputValue, isTyping]);

  // Cleanup abort on unmount
  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  const handleSelectCity = (loc: GeoLocation) => {
    abortRef.current?.abort();
    onSelect(loc);
    setIsTyping(false);
    setIsOpen(false);
    setResults([]);
    setHasSearched(false);
    setSearchError(null);
    setHighlightedIndex(-1);
    setInputValue(clearOnSelect ? '' : formatSelectedDisplay(loc));
    inputRef.current?.blur();
    onClose?.();
  };

  const handleClear = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    abortRef.current?.abort();
    setInputValue('');
    setIsTyping(true);
    setIsOpen(true);
    setResults([]);
    setHasSearched(false);
    setSearchError(null);
    setHighlightedIndex(-1);
    inputRef.current?.focus();
  };

  const handleUseGps = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!onUseCurrentLocation || isLocating) return;
    setIsLocating(true);
    try {
      await onUseCurrentLocation();
    } finally {
      setIsLocating(false);
      setIsOpen(false);
      setIsTyping(false);
      onClose?.();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
      setIsTyping(false);
      setHighlightedIndex(-1);
      if (!clearOnSelect) {
        setInputValue(formatSelectedDisplay(selectedLocation));
      }
      inputRef.current?.blur();
      onClose?.();
      return;
    }

    if (!isOpen) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (results.length > 0) {
        setHighlightedIndex((prev) => (prev + 1) % results.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (results.length > 0) {
        setHighlightedIndex((prev) => (prev <= 0 ? results.length - 1 : prev - 1));
      }
    } else if (e.key === 'Enter') {
      if (highlightedIndex >= 0 && results[highlightedIndex]) {
        e.preventDefault();
        handleSelectCity(results[highlightedIndex]);
      }
    }
  };

  const showDropdown =
    isOpen &&
    (Boolean(onUseCurrentLocation) ||
      isLoading ||
      searchError !== null ||
      results.length > 0 ||
      (hasSearched && inputValue.trim().length >= 2));

  return (
    <div ref={containerRef} className="relative w-full">
      <div
        className="flex items-center rounded-xl border transition-colors min-h-[40px]"
        style={{
          backgroundColor: 'var(--card-solid)',
          borderColor: isOpen ? 'var(--accent-primary)' : 'var(--border-color)',
        }}
      >
        <div className="pl-3 pr-2 shrink-0 flex items-center" style={{ color: 'var(--accent-text)' }}>
          {icon === 'pin' ? (
            <MapPin className="w-4 h-4" />
          ) : (
            <Search className="w-4 h-4" />
          )}
        </div>

        <input
          ref={inputRef}
          type="text"
          aria-label={ariaLabel}
          aria-expanded={showDropdown}
          aria-autocomplete="list"
          role="combobox"
          placeholder={placeholder}
          value={inputValue}
          onFocus={() => {
            setIsOpen(true);
            // Select existing city name so user can type immediately to replace it
            if (!clearOnSelect && !isTyping && inputValue) {
              requestAnimationFrame(() => inputRef.current?.select());
            }
          }}
          onChange={(e) => {
            setInputValue(e.target.value);
            setIsTyping(true);
            setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          className="w-full py-2 pr-2 text-xs sm:text-sm bg-transparent outline-none truncate"
          style={{ color: 'var(--text-primary)' }}
        />

        {isLoading && (
          <Loader2
            className="w-4 h-4 mr-2 animate-spin shrink-0"
            style={{ color: 'var(--accent-text)' }}
          />
        )}

        {inputValue && (
          <button
            type="button"
            onMouseDown={handleClear}
            className="p-1.5 mr-1 rounded-lg transition-colors surface-interactive shrink-0"
            style={{ color: 'var(--text-secondary)' }}
            aria-label="Clear search input"
            title="Clear"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {showDropdown && (
        <div
          role="listbox"
          className="absolute left-0 right-0 mt-1.5 rounded-xl border p-1.5 z-[80] max-h-72 overflow-y-auto"
          style={{
            backgroundColor: 'var(--card-solid)',
            borderColor: 'var(--border-color)',
            boxShadow: 'var(--shadow-elevated)',
          }}
        >
          {onUseCurrentLocation && (
            <>
              <button
                type="button"
                disabled={isLocating}
                onMouseDown={handleUseGps}
                onClick={handleUseGps}
                className="w-full flex items-center gap-2 px-3 py-2.5 text-xs rounded-lg text-left font-semibold transition-colors surface-interactive disabled:opacity-60"
                style={{ color: 'var(--accent-text)' }}
              >
                {isLocating ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                ) : (
                  <NavIcon className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>{isLocating ? 'Detecting GPS location...' : 'Use Current GPS Location'}</span>
              </button>
              {(results.length > 0 || isLoading || hasSearched || searchError) && (
                <div className="h-px my-1" style={{ backgroundColor: 'var(--border-color)' }} />
              )}
            </>
          )}

          {isLoading && results.length === 0 && (
            <div
              className="px-3 py-4 text-xs flex items-center justify-center gap-2"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Loader2 className="w-3.5 h-3.5 animate-spin" style={{ color: 'var(--accent-text)' }} />
              <span>Searching genuine cities...</span>
            </div>
          )}

          {searchError && !isLoading && (
            <div className="px-3 py-3 text-xs flex items-center gap-2 text-rose-500">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{searchError}</span>
            </div>
          )}

          {!isLoading && !searchError && hasSearched && results.length === 0 && inputValue.trim().length >= 2 && (
            <div className="px-3 py-4 text-center">
              <p className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                No cities found for &ldquo;{inputValue.trim()}&rdquo;
              </p>
              <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                Check spelling or try searching by city name (e.g. Gurugram, Delhi, Mumbai, London).
              </p>
            </div>
          )}

          {results.map((item, idx) => {
            const key = getLocationKey(item);
            const subtitle = formatLocationSubtitle(item);
            const isHighlighted = idx === highlightedIndex;
            const marked = isMarked ? isMarked(item) : false;

            return (
              <button
                key={key}
                type="button"
                role="option"
                aria-selected={isHighlighted}
                onMouseEnter={() => setHighlightedIndex(idx)}
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSelectCity(item);
                }}
                onClick={(e) => {
                  e.preventDefault();
                  handleSelectCity(item);
                }}
                className="w-full flex items-center justify-between gap-2 px-3 py-2.5 text-left rounded-lg transition-colors"
                style={{
                  backgroundColor: isHighlighted ? 'var(--surface-hover)' : 'transparent',
                  color: 'var(--text-primary)',
                }}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <MapPin
                    className="w-3.5 h-3.5 mt-0.5 shrink-0"
                    style={{ color: isHighlighted ? 'var(--accent-text)' : 'var(--text-secondary)' }}
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                      {item.name}
                    </div>
                    <div className="text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>
                      {subtitle || `${item.latitude.toFixed(2)}°, ${item.longitude.toFixed(2)}°`}
                    </div>
                  </div>
                </div>

                {marked ? (
                  <span className="text-[11px] font-semibold flex items-center gap-1 text-emerald-500 shrink-0">
                    <Check className="w-3.5 h-3.5" />
                    <span>Saved</span>
                  </span>
                ) : actionLabel ? (
                  <span
                    className="text-[11px] font-bold shrink-0"
                    style={{ color: 'var(--accent-text)' }}
                  >
                    {actionLabel}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
