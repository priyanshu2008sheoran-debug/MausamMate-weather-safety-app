import React, { useState, useEffect } from 'react';
import {
  Compass,
  MapPin,
  Clock,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Circle,
  ShieldAlert,
  ShieldCheck,
  Info,
  Car,
  Bike,
  Truck,
  Bus,
  RotateCcw,
  Printer,
  ArrowRight,
  ArrowLeftRight,
  Wrench,
  Loader2,
} from 'lucide-react';
import { useWeather } from '../context/WeatherContext';
import {
  GeoLocation,
  JourneyType,
  TravelAdvisorResult,
  VehicleType,
  isSameLocation,
} from '../types/weather';
import { fetchCompleteWeather } from '../services/weatherService';
import { requestSmartTravelAdvice } from '../services/travelAdvisorService';
import { CitySearchInput } from './CitySearchInput';

interface VehicleOption {
  type: VehicleType;
  label: string;
  category: string;
  icon: React.ComponentType<{ className?: string }>;
  vulnerability: 'High Exposure' | 'Moderate';
  description: string;
}

const VEHICLES: VehicleOption[] = [
  {
    type: 'motorcycle',
    label: 'Motorcycle / Scooter',
    category: 'Two-Wheeler',
    icon: Bike,
    vulnerability: 'High Exposure',
    description: 'High road surface sensitivity, crosswind buffeting, and direct weather exposure.',
  },
  {
    type: 'car',
    label: 'Car (Sedan / Hatchback)',
    category: 'Passenger',
    icon: Car,
    vulnerability: 'Moderate',
    description: 'Enclosed cabin, hydroplaning risk at highway speeds, windshield fogging.',
  },
  {
    type: 'suv',
    label: 'SUV / 4×4',
    category: 'High Clearance',
    icon: Car,
    vulnerability: 'Moderate',
    description: 'Higher clearance and AWD traction, with higher center of gravity in strong crosswinds.',
  },
  {
    type: 'bicycle',
    label: 'Bicycle / E-Bike',
    category: 'Micro-Mobility',
    icon: Bike,
    vulnerability: 'High Exposure',
    description: 'Exposed rider, longer wet braking distances, high vulnerability in heavy rain.',
  },
  {
    type: 'auto_rickshaw',
    label: 'Auto-rickshaw',
    category: 'Three-Wheeler',
    icon: Car,
    vulnerability: 'High Exposure',
    description: 'Three-wheeled balance, side rainwater spray, low engine intake near floodwater.',
  },
  {
    type: 'bus',
    label: 'Bus / Public Transit',
    category: 'Commercial Passenger',
    icon: Bus,
    vulnerability: 'Moderate',
    description: 'Large side surface prone to crosswinds on bridges and longer stopping distances.',
  },
  {
    type: 'truck',
    label: 'Truck / Heavy Vehicle',
    category: 'Freight / Hauler',
    icon: Truck,
    vulnerability: 'Moderate',
    description: 'Cargo stability, air-brake moisture checks, and extended wet braking distance.',
  },
];

const EQUIPMENT_OPTIONS = [
  { id: 'rain_gear', label: 'Waterproof Raincoat / Poncho' },
  { id: 'fog_lights', label: 'Fog Lights / Auxiliary Lamps' },
  { id: 'winter_tyres', label: 'Winter / All-Weather Tyres' },
  { id: 'snow_chains', label: 'Snow Chains (Alpine Passes)' },
  { id: 'puncture_kit', label: 'Puncture Repair Kit & Inflator' },
  { id: 'water', label: 'Drinking Water & Hydration Kit' },
  { id: 'first_aid', label: 'First Aid Kit & Warning Triangle' },
];

const DEFAULT_ALT_DESTINATION: GeoLocation = {
  id: 1269515,
  name: 'Jaipur',
  latitude: 26.91962,
  longitude: 75.78781,
  country: 'India',
  country_code: 'IN',
  admin1: 'Rajasthan',
  timezone: 'Asia/Kolkata',
};

const FALLBACK_ALT_DESTINATION: GeoLocation = {
  id: 1261481,
  name: 'New Delhi',
  latitude: 28.62137,
  longitude: 77.2148,
  country: 'India',
  country_code: 'IN',
  admin1: 'National Capital Territory of Delhi',
  timezone: 'Asia/Kolkata',
};

export const SmartTravelAdvisor: React.FC = () => {
  const { location, defaultVehicle, setDefaultVehicle } = useWeather();

  const [selectedVehicle, setSelectedVehicle] = useState<VehicleType>(defaultVehicle || 'motorcycle');
  const [origin, setOrigin] = useState<GeoLocation>(location);
  const [destination, setDestination] = useState<GeoLocation>(() =>
    isSameLocation(location, DEFAULT_ALT_DESTINATION) ? FALLBACK_ALT_DESTINATION : DEFAULT_ALT_DESTINATION
  );
  const [departureDate, setDepartureDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [departureTime, setDepartureTime] = useState<string>('09:00');
  const [journeyType, setJourneyType] = useState<JourneyType>('highway');
  const [selectedEquipment, setSelectedEquipment] = useState<string[]>(['rain_gear', 'water', 'puncture_kit']);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [result, setResult] = useState<TravelAdvisorResult | null>(null);

  // Sync starting location whenever the centralized global city changes (e.g., user selects Gurugram on Homepage)
  useEffect(() => {
    setOrigin(location);
    setDestination((prevDest) => {
      if (isSameLocation(location, prevDest)) {
        return isSameLocation(location, DEFAULT_ALT_DESTINATION)
          ? FALLBACK_ALT_DESTINATION
          : DEFAULT_ALT_DESTINATION;
      }
      return prevDest;
    });
  }, [location.latitude, location.longitude, location.name]);

  // Sync default vehicle preference
  useEffect(() => {
    if (defaultVehicle) {
      setSelectedVehicle(defaultVehicle);
    }
  }, [defaultVehicle]);

  const handleSelectVehicle = (type: VehicleType) => {
    setSelectedVehicle(type);
    setDefaultVehicle(type);
  };

  const toggleEquipment = (id: string) => {
    setSelectedEquipment((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleChecklistItem = (id: string) => {
    setResult((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        checklist: prev.checklist.map((item) =>
          item.id === id ? { ...item, checked: !item.checked } : item
        ),
      };
    });
  };

  const handleSwapLocations = () => {
    const prevOrigin = origin;
    setOrigin(destination);
    setDestination(prevOrigin);
  };

  const handleAnalyze = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (isAnalyzing) return;

    setIsAnalyzing(true);
    setAnalysisError(null);

    try {
      const [originPayload, destPayload] = await Promise.all([
        fetchCompleteWeather(origin),
        fetchCompleteWeather(destination),
      ]);

      const advice = await requestSmartTravelAdvice({
        vehicleType: selectedVehicle,
        originPayload,
        destPayload,
        departureTime: `${departureDate} at ${departureTime}`,
        journeyType,
        equipment: selectedEquipment,
      });

      setResult(advice);
      setTimeout(() => {
        document.getElementById('travel-results-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } catch (err: any) {
      console.error('Advisor error:', err);
      setAnalysisError(
        err?.message || 'Unable to analyze weather along this route. Please check your connection and retry.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const completedChecklistCount = result?.checklist.filter((i) => i.checked).length || 0;
  const totalChecklistCount = result?.checklist.length || 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="custom-banner p-6 sm:p-7">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold" style={{ color: 'var(--accent-text)' }}>
              Smart Travel Advisor · Route Weather Intelligence
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight mt-1" style={{ color: 'var(--text-primary)' }}>
              Vehicle-Specific Weather & Preparation Guide
            </h1>
            <p className="text-xs sm:text-sm mt-1.5 max-w-3xl leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Analyze real weather conditions between <strong>{origin.name}</strong> and <strong>{destination.name}</strong> for your selected vehicle, terrain, and departure time.
            </p>
          </div>

          <div
            className="text-xs font-semibold flex items-center gap-1.5 shrink-0 text-emerald-600 dark:text-emerald-400"
          >
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Live Open-Meteo Forecast Grounded</span>
          </div>
        </div>
      </div>

      {/* Main Input Form */}
      <form onSubmit={handleAnalyze} className="space-y-6">
        {/* Step 1: Vehicle Selection */}
        <div className="custom-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <span
                className="w-7 h-7 rounded-lg font-black text-xs flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--btn-primary-bg)', color: 'var(--btn-primary-text)' }}
              >
                1
              </span>
              <div>
                <h2 className="text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                  Select Your Vehicle
                </h2>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Safety checks and precautions adapt to your vehicle&apos;s stability, grip, and exposure.
                </p>
              </div>
            </div>

            <span className="text-xs font-semibold" style={{ color: 'var(--accent-text)' }}>
              Selected: {VEHICLES.find((v) => v.type === selectedVehicle)?.label}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {VEHICLES.map((v) => {
              const isSelected = selectedVehicle === v.type;
              const Icon = v.icon;

              return (
                <button
                  key={v.type}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleSelectVehicle(v.type)}
                  className="p-4 rounded-xl border text-left transition-all flex flex-col justify-between"
                  style={{
                    backgroundColor: isSelected ? 'var(--badge-bg)' : 'var(--surface-subtle)',
                    borderColor: isSelected ? 'var(--accent-primary)' : 'var(--border-color)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: isSelected ? 'var(--btn-primary-bg)' : 'var(--card-solid)',
                        color: isSelected ? 'var(--btn-primary-text)' : 'var(--accent-text)',
                      }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>

                    <span
                      className={`text-[11px] font-semibold ${
                        v.vulnerability === 'High Exposure'
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {v.vulnerability}
                    </span>
                  </div>

                  <div className="mt-3">
                    <div className="text-xs sm:text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                      {v.label}
                    </div>
                    <div className="text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                      {v.category}
                    </div>
                    <p
                      className="text-[11px] mt-1.5 leading-relaxed"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {v.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Journey Details */}
        <div className="custom-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div className="flex items-center gap-2.5">
              <span
                className="w-7 h-7 rounded-lg font-black text-xs flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--btn-primary-bg)', color: 'var(--btn-primary-text)' }}
              >
                2
              </span>
              <div>
                <h2 className="text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                  Journey Details & Route Corridor
                </h2>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Starting location automatically syncs with your active city ({location.name}), and you can change either city anytime.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSwapLocations}
              className="custom-btn-secondary text-xs flex items-center gap-1.5 min-h-[38px]"
              title="Swap starting point and destination"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>Swap Cities</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Starting Location */}
            <div>
              <label
                className="block text-xs font-bold mb-1.5"
                style={{ color: 'var(--text-secondary)' }}
              >
                Starting Location
              </label>
              <CitySearchInput
                selectedLocation={origin}
                onSelect={(loc) => setOrigin(loc)}
                icon="pin"
                placeholder="Search starting city..."
                ariaLabel="Starting location city search"
              />
            </div>

            {/* Destination */}
            <div>
              <label
                className="block text-xs font-bold mb-1.5"
                style={{ color: 'var(--text-secondary)' }}
              >
                Destination
              </label>
              <CitySearchInput
                selectedLocation={destination}
                onSelect={(loc) => setDestination(loc)}
                icon="search"
                placeholder="Search destination city..."
                ariaLabel="Destination city search"
              />
            </div>

            {/* Departure Date & Time */}
            <div>
              <label
                className="block text-xs font-bold mb-1.5"
                style={{ color: 'var(--text-secondary)' }}
              >
                Departure Schedule
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  aria-label="Departure date"
                  value={departureDate}
                  onChange={(e) => setDepartureDate(e.target.value)}
                  className="w-full px-2.5 py-2 min-h-[40px] rounded-xl border text-xs outline-none"
                  style={{
                    backgroundColor: 'var(--card-solid)',
                    borderColor: 'var(--border-color)',
                    color: 'var(--text-primary)',
                  }}
                />
                <input
                  type="time"
                  aria-label="Departure time"
                  value={departureTime}
                  onChange={(e) => setDepartureTime(e.target.value)}
                  className="w-full px-2.5 py-2 min-h-[40px] rounded-xl border text-xs outline-none"
                  style={{
                    backgroundColor: 'var(--card-solid)',
                    borderColor: 'var(--border-color)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
            </div>

            {/* Journey Terrain */}
            <div>
              <label
                className="block text-xs font-bold mb-1.5"
                style={{ color: 'var(--text-secondary)' }}
              >
                Journey Type
              </label>
              <select
                aria-label="Journey terrain type"
                value={journeyType}
                onChange={(e) => setJourneyType(e.target.value as JourneyType)}
                className="w-full px-3 py-2 min-h-[40px] rounded-xl border text-xs sm:text-sm outline-none"
                style={{
                  backgroundColor: 'var(--card-solid)',
                  borderColor: 'var(--border-color)',
                  color: 'var(--text-primary)',
                }}
              >
                <option value="city">City Commute (Urban / Waterlogging)</option>
                <option value="highway">Highway / Expressway (Wind & Speed)</option>
                <option value="mountain">Mountain / Ghat (Fog, Curves, Ice)</option>
              </select>
            </div>
          </div>

          {/* Optional Equipment */}
          <div className="mt-5 pt-4 border-t" style={{ borderColor: 'var(--border-color)' }}>
            <div className="text-xs font-bold mb-2.5" style={{ color: 'var(--text-secondary)' }}>
              Optional Vehicle Equipment Onboard
            </div>
            <div className="flex flex-wrap gap-2">
              {EQUIPMENT_OPTIONS.map((eq) => {
                const isSelected = selectedEquipment.includes(eq.id);
                return (
                  <button
                    key={eq.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => toggleEquipment(eq.id)}
                    className="px-3 py-2 rounded-xl text-xs font-semibold border transition-colors flex items-center gap-1.5 min-h-[38px]"
                    style={{
                      backgroundColor: isSelected ? 'var(--badge-bg)' : 'var(--surface-subtle)',
                      borderColor: isSelected ? 'var(--accent-primary)' : 'var(--border-color)',
                      color: isSelected ? 'var(--accent-text)' : 'var(--text-primary)',
                    }}
                  >
                    {isSelected ? (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <Circle className="w-3.5 h-3.5 opacity-40 shrink-0" />
                    )}
                    <span>{eq.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Submit Row */}
          <div
            className="mt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-4 border-t"
            style={{ borderColor: 'var(--border-color)' }}
          >
            <div className="text-xs flex items-start gap-2" style={{ color: 'var(--text-secondary)' }}>
              <Info className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent-text)' }} />
              <span>
                Compares live weather at <strong>{origin.name}</strong> and <strong>{destination.name}</strong>. Note: Turn-by-turn routing & live traffic APIs are not connected; analysis compares both locations&apos; real forecasts.
              </span>
            </div>

            <button
              type="submit"
              disabled={isAnalyzing}
              className="custom-btn-primary w-full sm:w-auto flex items-center justify-center gap-2 text-sm min-h-[44px] whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Analyzing Weather...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Smart Travel Advice</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

          {analysisError && (
            <div className="mt-4 p-3.5 rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{analysisError}</span>
            </div>
          )}
        </div>
      </form>

      {/* Results Dashboard */}
      {result && (
        <div id="travel-results-section" className="space-y-6 pt-2">
          {/* Risk Summary Card */}
          <div
            className="custom-card p-6 border"
            style={{
              borderColor:
                result.riskLevel === 'High Risk'
                  ? 'rgba(244, 63, 94, 0.55)'
                  : result.riskLevel === 'Caution'
                  ? 'rgba(245, 158, 11, 0.55)'
                  : 'rgba(16, 185, 129, 0.5)',
            }}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1.5 text-xs font-bold">
                  <span
                    className={`inline-flex items-center gap-1.5 ${
                      result.riskLevel === 'High Risk'
                        ? 'text-rose-600 dark:text-rose-400'
                        : result.riskLevel === 'Caution'
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {result.riskLevel === 'High Risk' ? (
                      <ShieldAlert className="w-4 h-4" />
                    ) : result.riskLevel === 'Caution' ? (
                      <AlertTriangle className="w-4 h-4" />
                    ) : (
                      <ShieldCheck className="w-4 h-4" />
                    )}
                    <span>{result.riskLevel}</span>
                  </span>
                  <span style={{ color: 'var(--text-secondary)' }}>·</span>
                  <span style={{ color: 'var(--text-secondary)' }}>
                    Vehicle: {VEHICLES.find((v) => v.type === result.vehicleType)?.label || result.vehicleType}
                  </span>
                  <span style={{ color: 'var(--text-secondary)' }}>·</span>
                  <span style={{ color: 'var(--text-secondary)' }}>Departure: {result.journey.departureTime}</span>
                </div>

                <h3 className="text-xl sm:text-2xl font-black" style={{ color: 'var(--text-primary)' }}>
                  {result.journey.originName} → {result.journey.destName}
                </h3>
                <p className="text-xs sm:text-sm mt-1.5 leading-relaxed max-w-3xl" style={{ color: 'var(--text-secondary)' }}>
                  {result.riskSummary}
                </p>
              </div>

              <div
                className="p-4 rounded-xl border max-w-sm shrink-0"
                style={{ backgroundColor: 'var(--surface-subtle)', borderColor: 'var(--border-color)' }}
              >
                <div className="text-xs font-bold mb-1" style={{ color: 'var(--accent-text)' }}>
                  Recommended Action
                </div>
                <div className="text-xs font-semibold leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                  {result.recommendedAction}
                </div>
              </div>
            </div>

            <div
              className="mt-4 pt-3 border-t flex items-start gap-2 text-[11px]"
              style={{ borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
              <span>
                Disclaimer: Weather forecasts cannot guarantee travel safety. Road surface hazards, local waterlogging, and traffic conditions require continuous defensive vigilance.
              </span>
            </div>
          </div>

          {/* Origin vs Destination Weather Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="custom-card p-5">
              <div
                className="flex items-center justify-between mb-3 border-b pb-2.5"
                style={{ borderColor: 'var(--border-color)' }}
              >
                <div className="flex items-center gap-2 font-bold text-sm" style={{ color: 'var(--accent-text)' }}>
                  <MapPin className="w-4 h-4 shrink-0" />
                  <span>Origin: {result.journey.originName}</span>
                </div>
                <span className="text-sm font-black font-mono tabular-nums" style={{ color: 'var(--text-primary)' }}>
                  {result.originWeather.temp}°C
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center tabular-nums">
                <div className="p-2.5 rounded-lg surface-subtle">
                  <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>Condition</div>
                  <div className="text-xs font-bold truncate mt-0.5">{result.originWeather.condition}</div>
                </div>
                <div className="p-2.5 rounded-lg surface-subtle">
                  <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>Rain Prob</div>
                  <div className="text-xs font-bold mt-0.5" style={{ color: 'var(--accent-text)' }}>
                    {result.originWeather.rainProb}%
                  </div>
                </div>
                <div className="p-2.5 rounded-lg surface-subtle">
                  <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>Wind</div>
                  <div className="text-xs font-bold mt-0.5">{result.originWeather.windSpeed} km/h</div>
                </div>
                <div className="p-2.5 rounded-lg surface-subtle">
                  <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>Visibility</div>
                  <div className="text-xs font-bold mt-0.5">
                    {result.originWeather.visibility >= 1000
                      ? `${(result.originWeather.visibility / 1000).toFixed(1)} km`
                      : `${result.originWeather.visibility} m`}
                  </div>
                </div>
              </div>
            </div>

            <div className="custom-card p-5">
              <div
                className="flex items-center justify-between mb-3 border-b pb-2.5"
                style={{ borderColor: 'var(--border-color)' }}
              >
                <div className="flex items-center gap-2 font-bold text-sm text-indigo-600 dark:text-indigo-400">
                  <Compass className="w-4 h-4 shrink-0" />
                  <span>Destination: {result.journey.destName}</span>
                </div>
                <span className="text-sm font-black font-mono tabular-nums" style={{ color: 'var(--text-primary)' }}>
                  {result.destWeather.temp}°C
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center tabular-nums">
                <div className="p-2.5 rounded-lg surface-subtle">
                  <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>Condition</div>
                  <div className="text-xs font-bold truncate mt-0.5">{result.destWeather.condition}</div>
                </div>
                <div className="p-2.5 rounded-lg surface-subtle">
                  <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>Rain Prob</div>
                  <div className="text-xs font-bold mt-0.5 text-indigo-600 dark:text-indigo-400">
                    {result.destWeather.rainProb}%
                  </div>
                </div>
                <div className="p-2.5 rounded-lg surface-subtle">
                  <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>Wind</div>
                  <div className="text-xs font-bold mt-0.5">{result.destWeather.windSpeed} km/h</div>
                </div>
                <div className="p-2.5 rounded-lg surface-subtle">
                  <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>Visibility</div>
                  <div className="text-xs font-bold mt-0.5">
                    {result.destWeather.visibility >= 1000
                      ? `${(result.destWeather.visibility / 1000).toFixed(1)} km`
                      : `${result.destWeather.visibility} m`}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Expected Conditions & Vehicle Impact */}
          <div className="custom-card p-6 space-y-3">
            <div className="flex items-center gap-2">
              <Wrench className="w-5 h-5" style={{ color: 'var(--accent-text)' }} />
              <h4 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                Expected Conditions & Vehicle Impact
              </h4>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {result.expectedConditions}
            </p>
            <div
              className="p-4 rounded-xl border text-xs sm:text-sm leading-relaxed"
              style={{
                backgroundColor: 'var(--surface-subtle)',
                borderColor: 'var(--border-color)',
                color: 'var(--text-primary)',
              }}
            >
              {result.vehicleImpact}
            </div>
          </div>

          {/* Interactive Smart Preparation Checklist */}
          <div className="custom-card p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  <h4 className="text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                    Prepare Before You Leave
                  </h4>
                </div>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  Click each item to mark it ready before departing.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right tabular-nums">
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                    {completedChecklistCount} / {totalChecklistCount}
                  </span>
                  <span className="text-[11px] block" style={{ color: 'var(--text-secondary)' }}>
                    Checked
                  </span>
                </div>
                <div className="w-24 bg-slate-400/25 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-emerald-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${(completedChecklistCount / Math.max(1, totalChecklistCount)) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {result.checklist.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="checkbox"
                  aria-checked={item.checked}
                  onClick={() => toggleChecklistItem(item.id)}
                  className="p-3.5 rounded-xl border text-left flex items-start gap-3 transition-colors"
                  style={{
                    backgroundColor: item.checked ? 'rgba(16, 185, 129, 0.12)' : 'var(--surface-subtle)',
                    borderColor: item.checked ? 'rgba(16, 185, 129, 0.45)' : 'var(--border-color)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <div className="mt-0.5 shrink-0">
                    {item.checked ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <Circle className="w-4 h-4 opacity-40" />
                    )}
                  </div>
                  <div className="flex-1 text-xs">
                    <span className={item.checked ? 'line-through opacity-75 font-medium' : 'font-medium'}>
                      {item.label}
                    </span>
                    <span className="ml-2 text-[10px] capitalize" style={{ color: 'var(--text-secondary)' }}>
                      · {item.category}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Pre-Departure & On-Road Precautions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="custom-card p-5">
              <h4 className="text-sm font-bold mb-3 flex items-center gap-2" style={{ color: 'var(--accent-text)' }}>
                <Wrench className="w-4 h-4" />
                <span>Preparation Recommendations</span>
              </h4>
              <ul className="space-y-2">
                {result.preparationAdvice.map((adv, idx) => (
                  <li key={idx} className="text-xs flex items-start gap-2 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    <span style={{ color: 'var(--accent-text)' }} className="font-bold shrink-0">•</span>
                    <span>{adv}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="custom-card p-5">
              <h4 className="text-sm font-bold text-amber-600 dark:text-amber-400 mb-3 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" />
                <span>On-Road Precautions</span>
              </h4>
              <ul className="space-y-2">
                {result.onRoadPrecautions.map((prec, idx) => (
                  <li key={idx} className="text-xs flex items-start gap-2 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    <span className="text-amber-500 font-bold shrink-0">•</span>
                    <span>{prec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Hourly Departure Timeline */}
          {result.timeline.length > 0 && (
            <div className="custom-card p-5">
              <h4 className="text-sm font-bold mb-3 flex items-center gap-2" style={{ color: 'var(--accent-text)' }}>
                <Clock className="w-4 h-4" />
                <span>Weather Timeline During Departure Window</span>
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 tabular-nums">
                {result.timeline.map((step, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl border text-center"
                    style={{ backgroundColor: 'var(--surface-subtle)', borderColor: 'var(--border-color)' }}
                  >
                    <div className="text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      {step.time}
                    </div>
                    <div className="text-xs font-bold mt-1 truncate" style={{ color: 'var(--text-primary)' }}>
                      {step.condition}
                    </div>
                    <div className="text-sm font-black font-mono my-1" style={{ color: 'var(--accent-text)' }}>
                      {step.originTemp}°C
                    </div>
                    <div className="text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      Rain: {step.rainProb}%
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Footer Bar */}
          <div
            className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl border text-xs"
            style={{ backgroundColor: 'var(--card-solid)', borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}
          >
            <div className="flex flex-wrap items-center gap-2 tabular-nums">
              <span>Source: {result.dataSource}</span>
              <span aria-hidden="true">·</span>
              <span>Updated {result.lastUpdated}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="custom-btn-secondary text-xs flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Checklist</span>
              </button>

              <button
                type="button"
                onClick={() => setResult(null)}
                className="custom-btn-secondary text-xs flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear Results</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
