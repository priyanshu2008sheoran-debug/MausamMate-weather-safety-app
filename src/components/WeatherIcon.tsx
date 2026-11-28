import React from 'react';
import {
  Sun,
  SunMedium,
  CloudSun,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudRainWind,
  Snowflake,
  CloudLightning,
  Wind,
  Droplets,
  AlertTriangle,
} from 'lucide-react';

interface WeatherIconProps {
  name: string;
  className?: string;
  isDay?: boolean;
}

export const WeatherIcon: React.FC<WeatherIconProps> = ({ name, className = 'w-6 h-6', isDay = true }) => {
  switch (name) {
    case 'Sun':
      return <Sun className={`${className} text-amber-400`} />;
    case 'SunMedium':
      return <SunMedium className={`${className} text-amber-300`} />;
    case 'CloudSun':
      return <CloudSun className={`${className} text-sky-300`} />;
    case 'Cloud':
      return <Cloud className={`${className} text-slate-400`} />;
    case 'CloudFog':
      return <CloudFog className={`${className} text-slate-300`} />;
    case 'CloudDrizzle':
      return <CloudDrizzle className={`${className} text-cyan-400`} />;
    case 'CloudRain':
      return <CloudRain className={`${className} text-blue-400`} />;
    case 'CloudRainWind':
      return <CloudRainWind className={`${className} text-blue-500`} />;
    case 'Snowflake':
      return <Snowflake className={`${className} text-indigo-200`} />;
    case 'CloudLightning':
      return <CloudLightning className={`${className} text-yellow-400`} />;
    case 'Wind':
      return <Wind className={`${className} text-teal-400`} />;
    case 'Droplets':
      return <Droplets className={`${className} text-blue-400`} />;
    default:
      return isDay ? <Sun className={`${className} text-amber-400`} /> : <Cloud className={`${className} text-slate-400`} />;
  }
};
