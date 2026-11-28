import React, { useState, useEffect } from 'react';
import {
  Settings,
  X,
  Palette,
  Bike,
  Bell,
  Check,
  User,
} from 'lucide-react';
import { useWeather } from '../context/WeatherContext';
import { ThemeMode, UserProfileType, VehicleType } from '../types/weather';

const THEMES: { id: ThemeMode; label: string; desc: string; previewClass: string }[] = [
  { id: 'midnight', label: 'Midnight Blue', desc: 'Deep navy night palette with sky-blue highlights', previewClass: 'bg-[#070d19] border-blue-500' },
  { id: 'ocean', label: 'Ocean Blue', desc: 'Maritime azure palette with cyan accents', previewClass: 'bg-[#021427] border-cyan-500' },
  { id: 'light', label: 'Light and Clean', desc: 'Crisp slate-white theme with cobalt accents', previewClass: 'bg-[#f1f5f9] border-blue-600' },
  { id: 'sunset', label: 'Sunset Gradient', desc: 'Dusk purple with warm amber highlights', previewClass: 'bg-[#140a21] border-orange-500' },
];

const VEHICLE_OPTIONS: { id: VehicleType; label: string }[] = [
  { id: 'motorcycle', label: 'Motorcycle / Scooter' },
  { id: 'car', label: 'Car (Sedan / Hatchback)' },
  { id: 'suv', label: 'SUV / 4×4' },
  { id: 'bicycle', label: 'Bicycle / E-Bike' },
  { id: 'auto_rickshaw', label: 'Auto-rickshaw' },
  { id: 'bus', label: 'Bus / Transit' },
  { id: 'truck', label: 'Truck / Heavy Hauler' },
];

const PROFILE_OPTIONS: { id: UserProfileType; label: string }[] = [
  { id: 'commuter', label: 'Bike Rider / Commuter' },
  { id: 'fitness', label: 'Outdoor Fitness Enthusiast' },
  { id: 'health', label: 'Health-Conscious User' },
  { id: 'traveller', label: 'Traveller' },
  { id: 'family', label: 'Parent / Family' },
  { id: 'farmer', label: 'Farmer / Gardener' },
  { id: 'beach', label: 'Beachgoer / Surfer' },
  { id: 'event', label: 'Outdoor Event Planner' },
];

interface NotifPrefs {
  rain: boolean;
  severe: boolean;
  fog: boolean;
  heat: boolean;
}

export const SettingsModal: React.FC = () => {
  const {
    isSettingsOpen,
    setIsSettingsOpen,
    theme,
    setTheme,
    defaultVehicle,
    setDefaultVehicle,
    activeProfile,
    setActiveProfile,
    setHasCompletedOnboarding,
  } = useWeather();

  const [notificationSettings, setNotificationSettings] = useState<NotifPrefs>(() => {
    try {
      const saved = localStorage.getItem('mausammate_notif_prefs');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return { rain: true, severe: true, fog: true, heat: true };
  });

  const [resetDone, setResetDone] = useState(false);

  useEffect(() => {
    if (!isSettingsOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsSettingsOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isSettingsOpen, setIsSettingsOpen]);

  if (!isSettingsOpen) return null;

  const toggleNotif = (key: keyof NotifPrefs) => {
    setNotificationSettings((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      localStorage.setItem('mausammate_notif_prefs', JSON.stringify(next));
      return next;
    });
  };

  const handleReset = () => {
    localStorage.clear();
    setResetDone(true);
    setTimeout(() => {
      window.location.reload();
    }, 800);
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setIsSettingsOpen(false);
      }}
    >
      <div
        className="w-full max-w-xl rounded-2xl border shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto"
        style={{
          backgroundColor: 'var(--card-solid)',
          borderColor: 'var(--border-color)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between pb-3 border-b mb-5"
          style={{ borderColor: 'var(--border-color)' }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'var(--badge-bg)', color: 'var(--accent-text)' }}
            >
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                Preferences & Settings
              </h3>
              <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                Customize themes, profile, default vehicle, and alert preferences.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsSettingsOpen(false)}
            aria-label="Close settings"
            className="p-1.5 rounded-lg surface-interactive"
            style={{ color: 'var(--text-secondary)' }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Theme Selector */}
          <div>
            <div className="text-xs font-bold mb-2.5 flex items-center gap-2" style={{ color: 'var(--accent-text)' }}>
              <Palette className="w-4 h-4" />
              <span>Appearance Themes</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {THEMES.map((t) => {
                const active = theme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setTheme(t.id)}
                    className="p-3 rounded-xl border text-left flex items-start gap-3 transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--badge-bg)' : 'var(--surface-subtle)',
                      borderColor: active ? 'var(--accent-primary)' : 'var(--border-color)',
                    }}
                  >
                    <div className={`w-6 h-6 rounded-lg border-2 ${t.previewClass} shrink-0 mt-0.5`} />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold flex items-center justify-between gap-1">
                        <span style={{ color: 'var(--text-primary)' }}>{t.label}</span>
                        {active && <Check className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent-text)' }} />}
                      </div>
                      <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                        {t.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Profile & Vehicle Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="settings-profile-select"
                className="text-xs font-bold mb-2 flex items-center gap-1.5"
                style={{ color: 'var(--accent-text)' }}
              >
                <User className="w-4 h-4" />
                <span>Active User Profile</span>
              </label>
              <select
                id="settings-profile-select"
                value={activeProfile}
                onChange={(e) => setActiveProfile(e.target.value as UserProfileType)}
                className="w-full px-3 py-2.5 min-h-[40px] rounded-xl border text-xs sm:text-sm outline-none"
                style={{
                  backgroundColor: 'var(--surface-subtle)',
                  borderColor: 'var(--border-color)',
                  color: 'var(--text-primary)',
                }}
              >
                {PROFILE_OPTIONS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="settings-vehicle-select"
                className="text-xs font-bold mb-2 flex items-center gap-1.5"
                style={{ color: 'var(--accent-text)' }}
              >
                <Bike className="w-4 h-4" />
                <span>Default Vehicle</span>
              </label>
              <select
                id="settings-vehicle-select"
                value={defaultVehicle}
                onChange={(e) => setDefaultVehicle(e.target.value as VehicleType)}
                className="w-full px-3 py-2.5 min-h-[40px] rounded-xl border text-xs sm:text-sm outline-none"
                style={{
                  backgroundColor: 'var(--surface-subtle)',
                  borderColor: 'var(--border-color)',
                  color: 'var(--text-primary)',
                }}
              >
                {VEHICLE_OPTIONS.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Notification Preferences */}
          <div>
            <div className="text-xs font-bold mb-2.5 flex items-center gap-2" style={{ color: 'var(--accent-text)' }}>
              <Bell className="w-4 h-4" />
              <span>Alert Preferences</span>
            </div>

            <div
              className="p-3.5 rounded-xl border space-y-3 text-xs"
              style={{ backgroundColor: 'var(--surface-subtle)', borderColor: 'var(--border-color)' }}
            >
              {(
                [
                  { key: 'rain', title: 'Rain & Shower Alerts', desc: 'Highlight when precipitation chance exceeds 50%' },
                  { key: 'severe', title: 'Severe Weather Warnings', desc: 'Thunderstorms, squalls, and lightning alerts' },
                  { key: 'fog', title: 'Dense Fog & Visibility', desc: 'Visibility drops below 1500 meters' },
                  { key: 'heat', title: 'Extreme Heat Advisories', desc: 'Daytime temperatures exceeding 38°C' },
                ] as const
              ).map((item) => (
                <label key={item.key} className="flex items-center justify-between gap-3 cursor-pointer">
                  <div>
                    <div className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {item.title}
                    </div>
                    <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                      {item.desc}
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={notificationSettings[item.key]}
                    onChange={() => toggleNotif(item.key)}
                    className="w-4 h-4 accent-sky-500 cursor-pointer shrink-0"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="pt-3 border-t space-y-3" style={{ borderColor: 'var(--border-color)' }}>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setHasCompletedOnboarding(false);
                  setIsSettingsOpen(false);
                }}
                className="custom-btn-secondary text-xs min-h-[38px]"
              >
                Restart Onboarding Tour
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="px-3.5 py-2 min-h-[38px] rounded-xl border border-rose-500/40 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-xs font-semibold transition-colors"
              >
                {resetDone ? 'Resetting...' : 'Reset Saved Data'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
