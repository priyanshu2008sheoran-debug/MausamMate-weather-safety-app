import React from 'react';
import {
  Home,
  Navigation as CompassIcon,
  Bike,
  Bookmark,
  BellRing,
  Sparkles,
} from 'lucide-react';
import { useWeather, ActiveTabType } from '../context/WeatherContext';

interface NavItem {
  id: ActiveTabType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  count?: number;
}

export const Navigation: React.FC = () => {
  const { activeTab, setActiveTab, weatherData } = useWeather();
  const alertCount = weatherData?.alerts?.length || 0;

  const NAV_ITEMS: NavItem[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'travel-advisor', label: 'Smart Travel Advisor', icon: CompassIcon },
    { id: 'before-you-ride', label: 'Before You Ride', icon: Bike },
    { id: 'my-places', label: 'My Places', icon: Bookmark },
    { id: 'alerts', label: 'Alerts', icon: BellRing, count: alertCount },
    { id: 'assistant', label: 'AI Weather Bot', icon: Sparkles },
  ];

  return (
    <nav
      aria-label="Primary sections"
      className="w-full border-b backdrop-blur-md sticky top-16 z-30 transition-colors"
      style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border-color)' }}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar py-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setActiveTab(item.id)}
                className="relative flex items-center gap-2 px-3 sm:px-4 py-2 min-h-[40px] rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 border"
                style={{
                  backgroundColor: isActive ? 'var(--badge-bg)' : 'transparent',
                  borderColor: isActive ? 'var(--accent-primary)' : 'transparent',
                  color: isActive ? 'var(--accent-text)' : 'var(--text-secondary)',
                }}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>

                {item.count !== undefined && item.count > 0 && (
                  <span className="text-[11px] font-bold px-1.5 py-0.5 rounded-full bg-amber-500 text-slate-950 leading-none tabular-nums">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
