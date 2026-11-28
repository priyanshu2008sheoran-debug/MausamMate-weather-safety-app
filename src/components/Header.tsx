import React, { useState, useRef, useEffect } from 'react';
import {
  CloudLightning,
  Sparkles,
  Settings,
  Bell,
  MessageSquarePlus,
  Palette,
  Check,
  ChevronDown,
  Bike,
  Activity,
  HeartPulse,
  Luggage,
  Users,
  Wheat,
  Waves,
  Calendar,
} from 'lucide-react';
import { useWeather } from '../context/WeatherContext';
import { ThemeMode, UserProfileType } from '../types/weather';
import { CitySearchInput } from './CitySearchInput';

const THEMES: { id: ThemeMode; label: string; dotColor: string }[] = [
  { id: 'midnight', label: 'Midnight Blue', dotColor: 'bg-blue-600' },
  { id: 'ocean', label: 'Ocean Blue', dotColor: 'bg-cyan-500' },
  { id: 'light', label: 'Light and Clean', dotColor: 'bg-amber-400' },
  { id: 'sunset', label: 'Sunset Gradient', dotColor: 'bg-orange-500' },
];

const PROFILES: { id: UserProfileType; label: string; shortLabel: string; icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }> }[] = [
  { id: 'commuter', label: 'Bike Rider / Commuter', shortLabel: 'Bike Rider', icon: Bike },
  { id: 'fitness', label: 'Fitness & Workout', shortLabel: 'Fitness', icon: Activity },
  { id: 'health', label: 'Health & Air Quality', shortLabel: 'Health', icon: HeartPulse },
  { id: 'traveller', label: 'Traveller', shortLabel: 'Traveller', icon: Luggage },
  { id: 'family', label: 'Parent & School', shortLabel: 'Family', icon: Users },
  { id: 'farmer', label: 'Farmer & Garden', shortLabel: 'Farmer', icon: Wheat },
  { id: 'beach', label: 'Beach & Marine', shortLabel: 'Beach', icon: Waves },
  { id: 'event', label: 'Event Planner', shortLabel: 'Events', icon: Calendar },
];

export const Header: React.FC = () => {
  const {
    location,
    setLocation,
    detectUserLocation,
    weatherData,
    activeProfile,
    setActiveProfile,
    theme,
    setTheme,
    setActiveTab,
    setIsAssistantOpen,
    setIsFeedbackOpen,
    setIsSettingsOpen,
  } = useWeather();

  const [isThemeMenuOpen, setIsThemeMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  const profileMenuRef = useRef<HTMLDivElement>(null);
  const themeMenuRef = useRef<HTMLDivElement>(null);

  // Close menus on outside click or Escape key
  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setIsProfileMenuOpen(false);
      }
      if (themeMenuRef.current && !themeMenuRef.current.contains(event.target as Node)) {
        setIsThemeMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsProfileMenuOpen(false);
        setIsThemeMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const alertCount = weatherData?.alerts?.length || 0;
  const currentProfileObj = PROFILES.find((p) => p.id === activeProfile) || PROFILES[0];
  const ActiveProfileIcon = currentProfileObj.icon;

  return (
    <header
      className="sticky top-0 z-50 w-full backdrop-blur-md border-b transition-colors"
      style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border-color)' }}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 min-h-16 py-2 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand */}
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          className="flex items-center gap-2.5 text-left shrink-0 rounded-xl focus-visible:outline-2"
          aria-label="MausamMate Home"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center shadow-md text-white shrink-0">
            <CloudLightning className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="hidden xs:block sm:block">
            <span
              className="text-lg sm:text-xl font-extrabold tracking-tight block leading-none whitespace-nowrap"
              style={{ color: 'var(--text-primary)' }}
            >
              Mausam<span style={{ color: 'var(--accent-text)' }}>Mate</span>
            </span>
            <span
              className="text-[11px] hidden md:block mt-0.5 whitespace-nowrap"
              style={{ color: 'var(--text-secondary)' }}
            >
              Personalized Weather & Travel Advisor
            </span>
          </div>
        </button>

        {/* Center: Always-ready Unified City Search */}
        <div className="flex-1 max-w-md min-w-[140px]">
          <CitySearchInput
            selectedLocation={location}
            onSelect={(loc) => setLocation(loc)}
            onUseCurrentLocation={async () => {
              await detectUserLocation();
            }}
            icon="pin"
            placeholder="Search any city..."
            ariaLabel="Search and select active city"
          />
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* Active Profile Dropdown (Accessible on both mobile and desktop) */}
          <div ref={profileMenuRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setIsProfileMenuOpen((prev) => !prev);
                setIsThemeMenuOpen(false);
              }}
              aria-expanded={isProfileMenuOpen}
              aria-haspopup="menu"
              className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl border text-xs font-semibold transition-colors min-h-[40px] whitespace-nowrap"
              style={{
                backgroundColor: 'var(--card-solid)',
                borderColor: isProfileMenuOpen ? 'var(--accent-primary)' : 'var(--border-color)',
                color: 'var(--text-primary)',
              }}
              title="Switch user profile"
            >
              <ActiveProfileIcon className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-text)' }} />
              <span className="hidden lg:inline">{currentProfileObj.shortLabel}</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-60 shrink-0" />
            </button>

            {isProfileMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-60 rounded-xl border p-1.5 z-[80]"
                style={{
                  backgroundColor: 'var(--card-solid)',
                  borderColor: 'var(--border-color)',
                  boxShadow: 'var(--shadow-elevated)',
                }}
              >
                <div
                  className="px-2.5 py-1.5 text-[11px] font-bold tracking-wide"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Select User Mode
                </div>
                {PROFILES.map((p) => {
                  const Icon = p.icon;
                  const active = activeProfile === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={active}
                      onClick={() => {
                        setActiveProfile(p.id);
                        setIsProfileMenuOpen(false);
                      }}
                      className="w-full flex items-center justify-between px-2.5 py-2 text-xs rounded-lg transition-colors"
                      style={{
                        backgroundColor: active ? 'var(--badge-bg)' : 'transparent',
                        color: active ? 'var(--accent-text)' : 'var(--text-primary)',
                        fontWeight: active ? 700 : 500,
                      }}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{p.label}</span>
                      </div>
                      {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Theme Dropdown */}
          <div ref={themeMenuRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setIsThemeMenuOpen((prev) => !prev);
                setIsProfileMenuOpen(false);
              }}
              aria-expanded={isThemeMenuOpen}
              aria-haspopup="menu"
              aria-label="Change UI Theme"
              className="p-2.5 rounded-xl border transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
              style={{
                backgroundColor: 'var(--card-solid)',
                borderColor: isThemeMenuOpen ? 'var(--accent-primary)' : 'var(--border-color)',
                color: 'var(--text-primary)',
              }}
              title="Change UI Theme"
            >
              <Palette className="w-4 h-4" />
            </button>

            {isThemeMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-48 rounded-xl border p-1.5 z-[80]"
                style={{
                  backgroundColor: 'var(--card-solid)',
                  borderColor: 'var(--border-color)',
                  boxShadow: 'var(--shadow-elevated)',
                }}
              >
                <div
                  className="px-2.5 py-1.5 text-[11px] font-bold tracking-wide"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Appearance Theme
                </div>
                {THEMES.map((t) => {
                  const active = theme === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={active}
                      onClick={() => {
                        setTheme(t.id);
                        setIsThemeMenuOpen(false);
                      }}
                      className="w-full flex items-center justify-between px-2.5 py-2 text-xs rounded-lg transition-colors"
                      style={{
                        backgroundColor: active ? 'var(--badge-bg)' : 'transparent',
                        color: active ? 'var(--accent-text)' : 'var(--text-primary)',
                        fontWeight: active ? 700 : 500,
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <span className={`w-3 h-3 rounded-full ${t.dotColor}`} />
                        <span>{t.label}</span>
                      </div>
                      {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Alerts Button */}
          <button
            type="button"
            onClick={() => setActiveTab('alerts')}
            aria-label={`Weather Alerts (${alertCount} active)`}
            className="relative p-2.5 rounded-xl border transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
            style={{
              backgroundColor: 'var(--card-solid)',
              borderColor: 'var(--border-color)',
              color: 'var(--text-primary)',
            }}
            title="Weather Alerts"
          >
            <Bell className="w-4 h-4" />
            {alertCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-500 text-slate-950 text-[10px] font-black rounded-full flex items-center justify-center tabular-nums">
                {alertCount}
              </span>
            )}
          </button>

          {/* Weather Feedback */}
          <button
            type="button"
            onClick={() => setIsFeedbackOpen(true)}
            aria-label="Report Local Weather Observations"
            className="p-2.5 rounded-xl border transition-colors min-h-[40px] min-w-[40px] hidden md:flex items-center justify-center"
            style={{
              backgroundColor: 'var(--card-solid)',
              borderColor: 'var(--border-color)',
              color: 'var(--text-primary)',
            }}
            title="Report Local Weather"
          >
            <MessageSquarePlus className="w-4 h-4" />
          </button>

          {/* Settings */}
          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            aria-label="Preferences and Settings"
            className="p-2.5 rounded-xl border transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
            style={{
              backgroundColor: 'var(--card-solid)',
              borderColor: 'var(--border-color)',
              color: 'var(--text-primary)',
            }}
            title="Preferences & Settings"
          >
            <Settings className="w-4 h-4" />
          </button>

          {/* Primary Action: Ask Gemini AI */}
          <button
            type="button"
            onClick={() => setIsAssistantOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl font-semibold text-xs transition-all min-h-[40px] whitespace-nowrap shrink-0"
            style={{
              backgroundColor: 'var(--btn-primary-bg)',
              color: 'var(--btn-primary-text)',
            }}
            title="Ask Gemini Weather AI"
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Ask AI</span>
          </button>
        </div>
      </div>
    </header>
  );
};
