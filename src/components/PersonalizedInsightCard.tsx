import React from 'react';
import {
  Sparkles,
  Bike,
  HeartPulse,
  Activity,
  Luggage,
  Users,
  Wheat,
  Waves,
  Calendar,
  ArrowRight,
} from 'lucide-react';
import { useWeather } from '../context/WeatherContext';

export const PersonalizedInsightCard: React.FC = () => {
  const { weatherData, activeProfile, setActiveTab } = useWeather();

  if (!weatherData) return null;
  const { current, hourly, daily, airQuality, location } = weatherData;

  const next6HoursRain = hourly.slice(0, 6).some((h) => h.rain_prob > 35);
  const maxRainNext6Hours = Math.max(...hourly.slice(0, 6).map((h) => h.rain_prob), 0);
  const isHighWind = current.wind_gusts > 35;
  const isLowVis = current.visibility < 2500;
  const isHot = current.temp > 35;

  const scrollToElement = (elementId: string) => {
    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  let title = '';
  let IconComponent = Sparkles;
  let summary = '';
  let actionText = '';
  let onAction: () => void = () => setActiveTab('travel-advisor');

  switch (activeProfile) {
    case 'commuter':
      IconComponent = Bike;
      title = 'Bike Rider & Commuter Insight';
      if (next6HoursRain) {
        summary = `Precipitation probability peaks at ${maxRainNext6Hours}% in the next 6 hours in ${location.name}. Expect wet asphalt and reduced tyre friction—carry waterproof riding gear and verify helmet visor clarity.`;
      } else if (isHighWind) {
        summary = `Crosswind gusts are clocking ${current.wind_gusts} km/h in ${location.name}. Maintain a firm grip over open bridges and flyovers and anticipate lateral drafts from heavy vehicles.`;
      } else if (isLowVis) {
        summary = `Low visibility conditions (${current.visibility}m) in ${location.name}. Use low-beam headlights and maintain a generous stopping distance.`;
      } else {
        summary = `Favorable riding conditions in ${location.name}. Temperature is ${current.temp}°C with clear visibility (${(current.visibility / 1000).toFixed(1)} km) and ${current.wind_speed} km/h wind.`;
      }
      actionText = 'Open Smart Travel Advisor';
      onAction = () => setActiveTab('travel-advisor');
      break;

    case 'fitness':
      IconComponent = Activity;
      title = 'Outdoor Workout & Fitness Insight';
      if (isHot) {
        summary = `Afternoon temperatures in ${location.name} reach ${daily[0]?.temp_max ?? current.temp}°C. Consider scheduling endurance running or cycling before 8:30 AM or after 6:30 PM to reduce heat stress.`;
      } else if (next6HoursRain) {
        summary = `Passing rain showers are forecast in ${location.name} (${maxRainNext6Hours}% peak chance). Consider covered tracks or pack a lightweight breathable shell.`;
      } else {
        summary = `Comfortable outdoor window in ${location.name} at ${current.temp}°C with ${current.humidity}% humidity. Hydrate regularly during cardio sessions.`;
      }
      actionText = 'View Best Outdoor Windows';
      onAction = () => scrollToElement('profile-widgets-section');
      break;

    case 'health':
      IconComponent = HeartPulse;
      title = 'Respiratory & Environmental Health';
      if (airQuality && airQuality.aqi > 150) {
        summary = `Air Quality Index in ${location.name} is ${airQuality.aqi} (${airQuality.aqiCategory}) with PM2.5 at ${airQuality.pm2_5} µg/m³. Consider limiting strenuous outdoor exertion and wearing N95 filtration outdoors.`;
      } else if (current.uv_index > 6) {
        summary = `High UV Index (${current.uv_index}) in ${location.name}. Use SPF 50+ sunscreen and UV-rated eyewear during peak midday hours.`;
      } else {
        summary = `Environmental indicators in ${location.name}: ${current.humidity}% humidity, ${current.pressure} hPa pressure${airQuality ? `, and AQI ${airQuality.aqi} (${airQuality.aqiCategory})` : ''}.`;
      }
      actionText = 'View Air Quality Breakdown';
      onAction = () => scrollToElement('air-quality-section');
      break;

    case 'traveller':
      IconComponent = Luggage;
      title = 'Travel & Transit Briefing';
      summary = `Current conditions in ${location.name}: ${current.condition}, ${current.temp}°C. ${
        next6HoursRain
          ? 'Rain showers are likely during transit—plan extra buffer time for highway travel.'
          : 'Stable atmospheric conditions for regional road transit.'
      }`;
      actionText = 'Open Smart Travel Advisor';
      onAction = () => setActiveTab('travel-advisor');
      break;

    case 'family':
      IconComponent = Users;
      title = 'Family & School Commute Snapshot';
      summary = `Upcoming school commute temperature in ${location.name} is ${hourly[1]?.temp ?? current.temp}°C. ${
        next6HoursRain
          ? 'Pack raincoats or umbrellas in backpacks due to upcoming shower chances.'
          : 'Dry conditions are currently forecast for school drop-off and pickup windows.'
      }`;
      actionText = 'View School Commute';
      onAction = () => scrollToElement('profile-widgets-section');
      break;

    case 'farmer':
      IconComponent = Wheat;
      title = 'Agricultural & Garden Forecast';
      summary = `7-day rainfall forecast for ${location.name}: ${daily.reduce((acc, d) => acc + d.rain_sum, 0).toFixed(1)} mm total precipitation with ${current.humidity}% humidity. ${
        current.temp < 4 ? 'Alert: Near-ground frost risk during dawn hours.' : 'Check wind speeds before foliar spraying.'
      }`;
      actionText = 'View Agricultural Outlook';
      onAction = () => scrollToElement('profile-widgets-section');
      break;

    case 'beach':
      IconComponent = Waves;
      title = 'Coastal & Marine Atmosphere';
      summary = `Surface wind in ${location.name}: ${current.wind_speed} km/h with gusts to ${current.wind_gusts} km/h. Daylight extends until ${daily[0]?.sunset || 'dusk'}. ${
        current.wind_speed > 30 ? 'Choppy waters and elevated gust risk.' : 'Mild breezes across coastal areas.'
      }`;
      actionText = 'Inspect Weather Map';
      onAction = () => scrollToElement('weather-map-section');
      break;

    case 'event':
      IconComponent = Calendar;
      title = 'Outdoor Event Weather Predictor';
      summary = `Peak rain probability today in ${location.name} is ${daily[0]?.rain_prob || 0}% with an afternoon high of ${daily[0]?.temp_max || current.temp}°C. ${
        daily[0]?.rain_prob && daily[0]?.rain_prob > 40
          ? 'Recommend preparing covered areas or waterproof canopies.'
          : 'Stable ambient conditions with low precipitation disruption.'
      }`;
      actionText = 'Consult AI Event Planner';
      onAction = () => setActiveTab('assistant');
      break;

    default:
      title = 'Weather Briefing';
      summary = `Today in ${location.name}: ${current.condition} with temperatures ranging from ${daily[0]?.temp_min ?? '--'}°C to ${daily[0]?.temp_max ?? '--'}°C.`;
      actionText = 'Open Smart Advisor';
      onAction = () => setActiveTab('travel-advisor');
  }

  return (
    <div className="custom-banner p-5 shadow-sm">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <div
            className="w-11 h-11 rounded-xl border flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--badge-bg)',
              borderColor: 'var(--border-color)',
              color: 'var(--accent-text)',
            }}
          >
            <IconComponent className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold" style={{ color: 'var(--accent-text)' }}>
              Your Weather Insight · {location.name}
            </div>
            <h2 className="text-base sm:text-lg font-bold mt-0.5" style={{ color: 'var(--text-primary)' }}>
              {title}
            </h2>
            <p className="text-xs sm:text-sm mt-1 leading-relaxed max-w-3xl" style={{ color: 'var(--text-secondary)' }}>
              {summary}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onAction}
          className="custom-btn-secondary shrink-0 flex items-center gap-1.5 text-xs min-h-[40px] whitespace-nowrap"
          style={{ color: 'var(--accent-text)' }}
        >
          <span>{actionText}</span>
          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
        </button>
      </div>
    </div>
  );
};
