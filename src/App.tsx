/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { WeatherProvider, useWeather } from './context/WeatherContext';
import { Header } from './components/Header';
import { Navigation } from './components/Navigation';
import { PersonalizedInsightCard } from './components/PersonalizedInsightCard';
import { CurrentWeatherCard } from './components/CurrentWeatherCard';
import { InteractiveWeatherMap } from './components/InteractiveWeatherMap';
import { HourlyForecastCard } from './components/HourlyForecastCard';
import { DailyForecastCard } from './components/DailyForecastCard';
import { AirQualityCard } from './components/AirQualityCard';
import { ProfileWidgets } from './components/ProfileWidgets';
import { SmartTravelAdvisor } from './components/SmartTravelAdvisor';
import { BeforeYouRideTab } from './components/BeforeYouRideTab';
import { MyPlacesTab } from './components/MyPlacesTab';
import { AlertsTab } from './components/AlertsTab';
import { AssistantChatPanel, GeminiAssistantModal } from './components/GeminiAssistantModal';
import { FeedbackModal } from './components/FeedbackModal';
import { SettingsModal } from './components/SettingsModal';
import { OnboardingModal } from './components/OnboardingModal';
import {
  Sparkles,
  Compass,
  ArrowRight,
  AlertTriangle,
  RefreshCw,
  X,
} from 'lucide-react';

const MainAppContent: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    location,
    error,
    clearError,
    refreshWeather,
    isAssistantOpen,
    setIsAssistantOpen,
  } = useWeather();

  return (
    <div className="min-h-screen flex flex-col transition-colors selection:bg-sky-500/20">
      <Header />
      <Navigation />

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-6">
        {/* Global Error Banner if Weather API or GPS fails */}
        {error && (
          <div
            role="alert"
            className="p-4 rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300 text-xs sm:text-sm flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2 min-w-0">
              <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0" />
              <span>{error}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => refreshWeather()}
                className="px-3 py-1.5 rounded-lg border border-rose-500/40 hover:bg-rose-500/20 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
              <button
                type="button"
                onClick={clearError}
                aria-label="Dismiss error"
                className="p-1.5 rounded-lg hover:bg-rose-500/20 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Tab 1: Personalized Home */}
        {activeTab === 'home' && (
          <div className="space-y-6">
            <PersonalizedInsightCard />

            <CurrentWeatherCard />

            {/* Interactive Weather Map with Rainfall Radar & Temperature Heatmap toggles */}
            <InteractiveWeatherMap />

            {/* Smart Travel Advisor Quick Launch */}
            <div className="custom-banner p-5 sm:p-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div
                    className="w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: 'var(--badge-bg)',
                      borderColor: 'var(--border-color)',
                      color: 'var(--accent-text)',
                    }}
                  >
                    <Compass className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-xs font-bold" style={{ color: 'var(--accent-text)' }}>
                      Smart Travel Advisor · Starting from {location.name}
                    </div>
                    <h3 className="text-base sm:text-lg font-bold mt-0.5" style={{ color: 'var(--text-primary)' }}>
                      Traveling today? Get vehicle-specific route weather & preparation advice
                    </h3>
                    <p className="text-xs mt-0.5 max-w-2xl" style={{ color: 'var(--text-secondary)' }}>
                      Compare departure and destination forecasts with an interactive pre-trip checklist.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab('travel-advisor')}
                  className="custom-btn-primary shrink-0 flex items-center gap-2 text-xs sm:text-sm min-h-[42px] whitespace-nowrap"
                >
                  <span>Launch Advisor</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <HourlyForecastCard />

            {/* Two-Column Grid: 7-Day Outlook & Air Quality / Profile Widgets */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              <div className="lg:col-span-2">
                <DailyForecastCard />
              </div>
              <div className="lg:col-span-1 space-y-6">
                <AirQualityCard />
                <ProfileWidgets />
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Smart Travel Advisor */}
        {activeTab === 'travel-advisor' && <SmartTravelAdvisor />}

        {/* Tab 3: Before You Ride */}
        {activeTab === 'before-you-ride' && <BeforeYouRideTab />}

        {/* Tab 4: My Places */}
        {activeTab === 'my-places' && <MyPlacesTab />}

        {/* Tab 5: Alerts */}
        {activeTab === 'alerts' && <AlertsTab />}

        {/* Tab 6: AI Weather Bot (Embedded directly for instant usability) */}
        {activeTab === 'assistant' && (
          <div className="max-w-3xl mx-auto">
            <AssistantChatPanel embedded />
          </div>
        )}
      </main>

      {/* Floating Action Button for Gemini Assistant (hidden when assistant tab/modal is already active) */}
      {activeTab !== 'assistant' && !isAssistantOpen && (
        <button
          type="button"
          onClick={() => setIsAssistantOpen(true)}
          className="fixed bottom-5 right-5 z-40 px-4 py-3 min-h-[44px] rounded-2xl font-bold text-xs sm:text-sm shadow-xl flex items-center gap-2 transition-transform hover:scale-105"
          style={{
            backgroundColor: 'var(--btn-primary-bg)',
            color: 'var(--btn-primary-text)',
          }}
          title="Ask Weather AI"
        >
          <Sparkles className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">Ask Weather AI</span>
        </button>
      )}

      {/* Quiet Footer */}
      <footer
        className="border-t py-6 mt-12 transition-colors"
        style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-extrabold" style={{ color: 'var(--accent-text)' }}>
              MausamMate
            </span>
            <span aria-hidden="true">·</span>
            <span>Personalized Weather & Smart Travel Advisor</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px]">
            <span>Data: Open-Meteo & CAMS Air Quality</span>
          </div>
        </div>
      </footer>

      {/* Global Modals */}
      <OnboardingModal />
      <GeminiAssistantModal />
      <FeedbackModal />
      <SettingsModal />
    </div>
  );
};

export default function App() {
  return (
    <WeatherProvider>
      <MainAppContent />
    </WeatherProvider>
  );
}
