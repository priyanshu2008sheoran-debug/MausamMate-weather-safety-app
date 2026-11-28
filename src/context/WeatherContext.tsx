import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import {
  CompleteWeatherPayload,
  fetchCompleteWeather,
  reverseGeocodeLocation,
} from '../services/weatherService';
import {
  GeoLocation,
  ThemeMode,
  UserProfileType,
  VehicleType,
  isSameLocation,
} from '../types/weather';

export type ActiveTabType =
  | 'home'
  | 'travel-advisor'
  | 'before-you-ride'
  | 'my-places'
  | 'alerts'
  | 'assistant';

interface WeatherContextType {
  location: GeoLocation;
  setLocation: (loc: GeoLocation) => void;
  weatherData: CompleteWeatherPayload | null;
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  clearError: () => void;
  refreshWeather: () => Promise<void>;
  detectUserLocation: () => Promise<GeoLocation | null>;

  savedLocations: GeoLocation[];
  saveLocation: (loc: GeoLocation) => void;
  removeSavedLocation: (loc: GeoLocation) => void;
  isLocationSaved: (loc: GeoLocation) => boolean;

  activeProfile: UserProfileType;
  setActiveProfile: (profile: UserProfileType) => void;

  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;

  defaultVehicle: VehicleType;
  setDefaultVehicle: (vehicle: VehicleType) => void;

  hasCompletedOnboarding: boolean;
  setHasCompletedOnboarding: (val: boolean) => void;

  activeTab: ActiveTabType;
  setActiveTab: (tab: ActiveTabType) => void;

  isAssistantOpen: boolean;
  setIsAssistantOpen: (open: boolean) => void;

  isFeedbackOpen: boolean;
  setIsFeedbackOpen: (open: boolean) => void;

  isSettingsOpen: boolean;
  setIsSettingsOpen: (open: boolean) => void;
}

const DEFAULT_LOCATION: GeoLocation = {
  id: 1261481,
  name: 'New Delhi',
  latitude: 28.62137,
  longitude: 77.2148,
  country: 'India',
  country_code: 'IN',
  admin1: 'National Capital Territory of Delhi',
  timezone: 'Asia/Kolkata',
};

const DEFAULT_SAVED_LOCATIONS: GeoLocation[] = [
  DEFAULT_LOCATION,
  {
    id: 1275339,
    name: 'Mumbai',
    latitude: 19.07283,
    longitude: 72.88261,
    country: 'India',
    country_code: 'IN',
    admin1: 'Maharashtra',
    timezone: 'Asia/Kolkata',
  },
  {
    id: 1277333,
    name: 'Bengaluru',
    latitude: 12.97194,
    longitude: 77.59369,
    country: 'India',
    country_code: 'IN',
    admin1: 'Karnataka',
    timezone: 'Asia/Kolkata',
  },
];

const WeatherContext = createContext<WeatherContextType | undefined>(undefined);

export const WeatherProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Theme state
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('mausammate_theme') as ThemeMode;
    return saved && ['midnight', 'ocean', 'light', 'sunset'].includes(saved) ? saved : 'midnight';
  });

  const setTheme = useCallback((t: ThemeMode) => {
    setThemeState(t);
    localStorage.setItem('mausammate_theme', t);
  }, []);

  // Centralized Location state
  const [location, setLocationState] = useState<GeoLocation>(() => {
    const saved = localStorage.getItem('mausammate_default_location');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed.name === 'string' && typeof parsed.latitude === 'number' && typeof parsed.longitude === 'number') {
          return parsed;
        }
      } catch {
        // fallback to default
      }
    }
    return DEFAULT_LOCATION;
  });

  const setLocation = useCallback((loc: GeoLocation) => {
    setLocationState(loc);
    localStorage.setItem('mausammate_default_location', JSON.stringify(loc));
  }, []);

  // Saved locations (deduplicated on load)
  const [savedLocations, setSavedLocations] = useState<GeoLocation[]>(() => {
    const saved = localStorage.getItem('mausammate_saved_locations');
    if (saved) {
      try {
        const parsed: GeoLocation[] = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const unique: GeoLocation[] = [];
          for (const loc of parsed) {
            if (loc && loc.name && typeof loc.latitude === 'number' && !unique.some((u) => isSameLocation(u, loc))) {
              unique.push(loc);
            }
          }
          return unique;
        }
      } catch {
        // fallback
      }
    }
    return DEFAULT_SAVED_LOCATIONS;
  });

  const saveLocation = useCallback((loc: GeoLocation) => {
    setSavedLocations((prev) => {
      if (prev.some((existing) => isSameLocation(existing, loc))) {
        return prev;
      }
      const updated = [...prev, loc];
      localStorage.setItem('mausammate_saved_locations', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const removeSavedLocation = useCallback((loc: GeoLocation) => {
    setSavedLocations((prev) => {
      const updated = prev.filter((existing) => !isSameLocation(existing, loc));
      localStorage.setItem('mausammate_saved_locations', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const isLocationSaved = useCallback(
    (loc: GeoLocation) => savedLocations.some((existing) => isSameLocation(existing, loc)),
    [savedLocations]
  );

  // Vehicle preference
  const [defaultVehicle, setDefaultVehicleState] = useState<VehicleType>(() => {
    return (localStorage.getItem('mausammate_vehicle') as VehicleType) || 'motorcycle';
  });

  const setDefaultVehicle = useCallback((v: VehicleType) => {
    setDefaultVehicleState(v);
    localStorage.setItem('mausammate_vehicle', v);
  }, []);

  // Profile preference
  const [activeProfile, setActiveProfileState] = useState<UserProfileType>(() => {
    return (localStorage.getItem('mausammate_profile') as UserProfileType) || 'commuter';
  });

  const setActiveProfile = useCallback((p: UserProfileType) => {
    setActiveProfileState(p);
    localStorage.setItem('mausammate_profile', p);
    if (p === 'commuter') {
      setDefaultVehicle('motorcycle');
    }
  }, [setDefaultVehicle]);

  // Onboarding
  const [hasCompletedOnboarding, setHasCompletedOnboardingState] = useState<boolean>(() => {
    return localStorage.getItem('mausammate_onboarded') === 'true';
  });

  const setHasCompletedOnboarding = useCallback((val: boolean) => {
    setHasCompletedOnboardingState(val);
    localStorage.setItem('mausammate_onboarded', val ? 'true' : 'false');
  }, []);

  // Navigation tab
  const [activeTab, setActiveTab] = useState<ActiveTabType>('home');

  // Modals
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Weather data & loading with race-condition prevention
  const [weatherData, setWeatherData] = useState<CompleteWeatherPayload | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const loadWeather = useCallback(async (loc: GeoLocation, forceRefresh = false) => {
    // Cancel any in-flight weather request for a previous city
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    if (forceRefresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setError(null);

    try {
      const data = await fetchCompleteWeather(loc, {
        forceRefresh,
        signal: controller.signal,
      });
      if (!controller.signal.aborted) {
        setWeatherData(data);
      }
    } catch (err: any) {
      if (err?.name === 'AbortError') return;
      console.error('Weather load error:', err);
      setError(err?.message || 'Unable to load weather telemetry for this location. Please retry.');
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    }
  }, []);

  const refreshWeather = useCallback(async () => {
    await loadWeather(location, true);
  }, [loadWeather, location]);

  const clearError = useCallback(() => setError(null), []);

  useEffect(() => {
    loadWeather(location, false);
    return () => {
      abortControllerRef.current?.abort();
    };
  }, [location.latitude, location.longitude, location.name, loadWeather]);

  // Apply theme class to document root
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('theme-midnight', 'theme-ocean', 'theme-light', 'theme-sunset');
    root.classList.add(`theme-${theme}`);
    if (theme === 'light') {
      root.classList.remove('dark');
    } else {
      root.classList.add('dark');
    }
  }, [theme]);

  // Browser Geolocation with reverse geocoding
  const detectUserLocation = useCallback((): Promise<GeoLocation | null> => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        setError('Geolocation is not supported by your browser. Please search for your city manually.');
        resolve(null);
        return;
      }

      setIsLoading(true);
      setError(null);

      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            const lat = pos.coords.latitude;
            const lon = pos.coords.longitude;
            const resolvedLoc = await reverseGeocodeLocation(lat, lon);
            setLocation(resolvedLoc);
            resolve(resolvedLoc);
          } catch {
            setError('Could not resolve your GPS coordinates. Please search for your city manually.');
            setIsLoading(false);
            resolve(null);
          }
        },
        (geoErr) => {
          setIsLoading(false);
          setError(`Location permission unavailable (${geoErr.message}). You can search any city manually.`);
          resolve(null);
        },
        { timeout: 10000, enableHighAccuracy: false }
      );
    });
  }, [setLocation]);

  return (
    <WeatherContext.Provider
      value={{
        location,
        setLocation,
        weatherData,
        isLoading,
        isRefreshing,
        error,
        clearError,
        refreshWeather,
        detectUserLocation,
        savedLocations,
        saveLocation,
        removeSavedLocation,
        isLocationSaved,
        activeProfile,
        setActiveProfile,
        theme,
        setTheme,
        defaultVehicle,
        setDefaultVehicle,
        hasCompletedOnboarding,
        setHasCompletedOnboarding,
        activeTab,
        setActiveTab,
        isAssistantOpen,
        setIsAssistantOpen,
        isFeedbackOpen,
        setIsFeedbackOpen,
        isSettingsOpen,
        setIsSettingsOpen,
      }}
    >
      {children}
    </WeatherContext.Provider>
  );
};

export function useWeather() {
  const context = useContext(WeatherContext);
  if (!context) {
    throw new Error('useWeather must be used within a WeatherProvider');
  }
  return context;
}
