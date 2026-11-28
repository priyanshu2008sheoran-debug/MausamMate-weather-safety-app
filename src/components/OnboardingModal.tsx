import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  CloudLightning,
  CheckCircle2,
  Circle,
  ArrowRight,
  ArrowLeft,
  Check,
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
import { GeoLocation, UserProfileType, formatLocationSubtitle } from '../types/weather';
import { CitySearchInput } from './CitySearchInput';

const AVAILABLE_PROFILES: {
  id: UserProfileType;
  label: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  desc: string;
}[] = [
  { id: 'commuter', label: 'Bike Rider / Commuter', icon: Bike, desc: 'Rain probability, road grip, crosswind gusts' },
  { id: 'fitness', label: 'Outdoor Fitness Enthusiast', icon: Activity, desc: 'Exercise windows, UV index, heat alerts' },
  { id: 'health', label: 'Health-Conscious User', icon: HeartPulse, desc: 'Air Quality Index (AQI), PM2.5, respiratory tips' },
  { id: 'traveller', label: 'Traveller', icon: Luggage, desc: 'Route weather, Smart Travel Advisor, saved cities' },
  { id: 'family', label: 'Parent / Family', icon: Users, desc: 'School commute windows & raincoat reminders' },
  { id: 'farmer', label: 'Farmer / Gardener', icon: Wheat, desc: '7-day rainfall totals, frost alerts, spraying wind' },
  { id: 'beach', label: 'Beachgoer / Surfer', icon: Waves, desc: 'Surface winds, daylight window, UV outlook' },
  { id: 'event', label: 'Outdoor Event Planner', icon: Calendar, desc: 'Rain probability & wind planning' },
];

const INTERESTS = [
  'Rain & Monsoon Alerts',
  'Dense Fog & Highway Visibility',
  'Severe Weather & Thunderstorms',
  'Air Quality & PM2.5',
  'Extreme Heat Action Alerts',
  'Two-Wheeler Commute Safety',
  'UV Sun Protection Advice',
];

export const OnboardingModal: React.FC = () => {
  const {
    hasCompletedOnboarding,
    setHasCompletedOnboarding,
    activeProfile,
    setActiveProfile,
    location,
    setLocation,
    detectUserLocation,
  } = useWeather();

  const [step, setStep] = useState(1);
  const [selectedProfiles, setSelectedProfiles] = useState<UserProfileType[]>([activeProfile || 'commuter']);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([
    'Rain & Monsoon Alerts',
    'Two-Wheeler Commute Safety',
    'Dense Fog & Highway Visibility',
  ]);
  const [chosenCity, setChosenCity] = useState<GeoLocation>(location);

  useEffect(() => {
    setChosenCity(location);
  }, [location.latitude, location.longitude, location.name]);

  useEffect(() => {
    if (hasCompletedOnboarding) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setHasCompletedOnboarding(true);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [hasCompletedOnboarding, setHasCompletedOnboarding]);

  if (hasCompletedOnboarding) return null;

  const toggleProfile = (id: UserProfileType) => {
    setSelectedProfiles((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((p) => p !== id) : prev) : [...prev, id]
    );
  };

  const toggleInterest = (interest: string) => {
    setSelectedInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
    );
  };

  const handleFinish = () => {
    if (selectedProfiles.length > 0) {
      setActiveProfile(selectedProfiles[0]);
    }
    setLocation(chosenCity);
    setHasCompletedOnboarding(true);
  };

  const chosenSubtitle = formatLocationSubtitle(chosenCity);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm">
      <div
        className="w-full max-w-xl rounded-2xl border shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        style={{
          backgroundColor: 'var(--card-solid)',
          borderColor: 'var(--border-color)',
        }}
      >
        {/* Top Header */}
        <div
          className="p-5 border-b flex items-center justify-between"
          style={{ borderColor: 'var(--border-color)' }}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 text-white flex items-center justify-center">
              <CloudLightning className="w-5 h-5" />
            </div>
            <div>
              <span className="text-sm font-bold block" style={{ color: 'var(--text-primary)' }}>
                Welcome to MausamMate
              </span>
              <span className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                Step {step} of 5
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setHasCompletedOnboarding(true)}
            className="custom-btn-secondary text-xs min-h-[36px]"
          >
            Skip Setup
          </button>
        </div>

        {/* Step Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {step === 1 && (
            <div className="space-y-4 text-center py-3">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center text-white mx-auto shadow-lg">
                <Sparkles className="w-8 h-8" />
              </div>
              <h2 className="text-xl sm:text-2xl font-black" style={{ color: 'var(--text-primary)' }}>
                Your Personalized Weather & Travel Companion
              </h2>
              <p className="text-xs sm:text-sm max-w-md mx-auto leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                MausamMate adapts forecasts, safety alerts, and travel checklists to your daily activities and vehicle.
              </p>
              <div
                className="p-4 rounded-xl border text-xs text-left max-w-md mx-auto space-y-2.5"
                style={{ backgroundColor: 'var(--surface-subtle)', borderColor: 'var(--border-color)' }}
              >
                <div className="flex items-center gap-2 font-semibold" style={{ color: 'var(--accent-text)' }}>
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Real-time weather, interactive radar/heatmap & hourly forecasts</span>
                </div>
                <div className="flex items-center gap-2 font-semibold" style={{ color: 'var(--accent-text)' }}>
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Dedicated Bike Rider Mode & commuter wind/grip insights</span>
                </div>
                <div className="flex items-center gap-2 font-semibold" style={{ color: 'var(--accent-text)' }}>
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Smart Travel Advisor with vehicle-specific checklists</span>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <div>
                <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                  Select Your Profiles
                </h3>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Choose one or more profiles. You can switch anytime from the top bar.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {AVAILABLE_PROFILES.map((p) => {
                  const isSelected = selectedProfiles.includes(p.id);
                  const Icon = p.icon;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => toggleProfile(p.id)}
                      className="p-3 rounded-xl border text-left flex items-start gap-2.5 transition-colors"
                      style={{
                        backgroundColor: isSelected ? 'var(--badge-bg)' : 'var(--surface-subtle)',
                        borderColor: isSelected ? 'var(--accent-primary)' : 'var(--border-color)',
                      }}
                    >
                      <Icon
                        className="w-5 h-5 shrink-0 mt-0.5"
                        style={{ color: isSelected ? 'var(--accent-text)' : 'var(--text-secondary)' }}
                      />
                      <div>
                        <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                          {p.label}
                        </div>
                        <div className="text-[11px] mt-0.5 leading-tight" style={{ color: 'var(--text-secondary)' }}>
                          {p.desc}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                  Set Your Primary City
                </h3>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Search for any city or detect your GPS position.
                </p>
              </div>

              <CitySearchInput
                selectedLocation={chosenCity}
                onSelect={(loc) => setChosenCity(loc)}
                onUseCurrentLocation={async () => {
                  const detected = await detectUserLocation();
                  if (detected) setChosenCity(detected);
                }}
                icon="pin"
                placeholder="Search city (e.g. Gurugram, Delhi, Mumbai)..."
                ariaLabel="Primary location city search"
              />

              <div
                className="p-3.5 rounded-xl border text-xs flex items-center justify-between gap-2"
                style={{ backgroundColor: 'var(--surface-subtle)', borderColor: 'var(--border-color)' }}
              >
                <span style={{ color: 'var(--text-secondary)' }}>Selected City</span>
                <span className="font-bold text-right" style={{ color: 'var(--accent-text)' }}>
                  {chosenCity.name}
                  {chosenSubtitle ? `, ${chosenSubtitle}` : ''}
                </span>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-3">
              <div>
                <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                  Choose Your Weather Interests
                </h3>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Select the alerts and insights most relevant to your routine.
                </p>
              </div>

              <div className="space-y-2">
                {INTERESTS.map((int) => {
                  const isSelected = selectedInterests.includes(int);
                  return (
                    <button
                      key={int}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => toggleInterest(int)}
                      className="w-full p-3 rounded-xl border text-left text-xs font-semibold flex items-center justify-between transition-colors"
                      style={{
                        backgroundColor: isSelected ? 'var(--badge-bg)' : 'var(--surface-subtle)',
                        borderColor: isSelected ? 'var(--accent-primary)' : 'var(--border-color)',
                        color: isSelected ? 'var(--accent-text)' : 'var(--text-primary)',
                      }}
                    >
                      <span>{int}</span>
                      {isSelected ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 opacity-40 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-500 mx-auto">
                <Check className="w-8 h-8" />
              </div>
              <h2 className="text-xl sm:text-2xl font-black" style={{ color: 'var(--text-primary)' }}>
                You&apos;re All Set!
              </h2>
              <p className="text-xs sm:text-sm max-w-sm mx-auto leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                MausamMate is configured for <strong>{chosenCity.name}</strong>. You can switch cities, themes, or profiles anytime.
              </p>
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div
          className="p-4 border-t flex items-center justify-between"
          style={{ borderColor: 'var(--border-color)' }}
        >
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="custom-btn-secondary text-xs flex items-center gap-1.5 min-h-[40px]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          ) : (
            <div />
          )}

          {step < 5 ? (
            <button
              type="button"
              onClick={() => setStep(step + 1)}
              className="custom-btn-primary text-xs flex items-center gap-1.5 min-h-[40px]"
            >
              <span>Continue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              className="custom-btn-primary text-xs flex items-center gap-1.5 min-h-[42px]"
            >
              <span>Open MausamMate</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
