import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  X,
  Bot,
  User,
  Loader2,
  Trash2,
  MapPin,
} from 'lucide-react';
import { useWeather } from '../context/WeatherContext';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  isAiGenerated?: boolean;
}

const SAMPLE_QUESTIONS = [
  'Will it rain during my commute today?',
  'Is it safe to ride my bike right now?',
  'What is the best time to exercise outside?',
  'What should I pack for my travel today?',
  'Explain the current air quality and precautions.',
];

interface AssistantChatPanelProps {
  onClose?: () => void;
  embedded?: boolean;
}

export const AssistantChatPanel: React.FC<AssistantChatPanelProps> = ({ onClose, embedded = false }) => {
  const { location, weatherData, activeProfile } = useWeather();

  const buildWelcomeMessage = (): ChatMessage => ({
    id: `msg-welcome-${location.name}`,
    sender: 'assistant',
    text: `Hello! I'm MausamMate's Weather Assistant. I have live weather data for ${location.name} (${
      weatherData ? `${weatherData.current.temp}°C, ${weatherData.current.condition}` : 'loading current telemetry'
    }). Ask me about rain timing, commute readiness, air quality, or travel packing.`,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  });

  const [messages, setMessages] = useState<ChatMessage[]>(() => [buildWelcomeMessage()]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const lastCityRef = useRef<string>(location.name);

  // Sync welcome context whenever active city changes so chat never shows an outdated city
  useEffect(() => {
    if (lastCityRef.current !== location.name) {
      lastCityRef.current = location.name;
      setMessages((prev) => {
        if (prev.length <= 1) {
          return [buildWelcomeMessage()];
        }
        return [
          ...prev,
          {
            id: `city-switch-${Date.now()}`,
            sender: 'assistant',
            text: `Location updated to ${location.name}${
              weatherData ? ` (${weatherData.current.temp}°C, ${weatherData.current.condition})` : ''
            }. Ask me anything about the forecast here!`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ];
      });
    }
  }, [location.name, weatherData?.current.temp, weatherData?.current.condition]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async (userText = input) => {
    const trimmed = userText.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/gemini/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: messages.slice(-6).map((m) => ({ role: m.sender, content: m.text })),
          location: `${location.name}${location.admin1 ? `, ${location.admin1}` : ''}${location.country ? `, ${location.country}` : ''}`,
          currentWeather: weatherData
            ? {
                ...weatherData.current,
                precipitation_probability: weatherData.hourly[0]?.rain_prob ?? 0,
              }
            : null,
          hourlySummary: weatherData?.hourly
            .slice(0, 6)
            .map((h) => `${h.time.slice(11, 16)}: ${h.temp}°C (${h.rain_prob}% rain)`)
            .join(', '),
          userProfile: activeProfile,
        }),
      });

      if (!res.ok) {
        throw new Error(`Server returned ${res.status}`);
      }

      const data = await res.json();
      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'assistant',
        text: data.reply || 'Here is the weather outlook for your question.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isAiGenerated: data.isAiGenerated,
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      console.error('Chat error:', err);
      const fallbackMsg: ChatMessage = {
        id: `bot-fallback-${Date.now()}`,
        sender: 'assistant',
        text: `Based on live data in ${location.name}: Current temperature is ${
          weatherData?.current.temp ?? '--'
        }°C with ${weatherData?.current.condition ?? 'Fair'} conditions, ${
          weatherData?.hourly[0]?.rain_prob ?? 0
        }% rain chance, and ${weatherData?.current.wind_speed ?? 0} km/h winds.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isAiGenerated: false,
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className={`w-full rounded-2xl border flex flex-col overflow-hidden ${
        embedded ? 'h-[620px] max-h-[78vh] shadow-md' : 'max-w-2xl h-[600px] max-h-[88vh] shadow-2xl'
      }`}
      style={{
        backgroundColor: 'var(--card-solid)',
        borderColor: 'var(--border-color)',
      }}
    >
      {/* Header */}
      <div
        className="p-4 border-b flex items-center justify-between gap-2"
        style={{ borderColor: 'var(--border-color)' }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center text-white shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-extrabold truncate" style={{ color: 'var(--text-primary)' }}>
              MausamMate AI Weather Assistant
            </h3>
            <p className="text-[11px] flex items-center gap-1 truncate" style={{ color: 'var(--text-secondary)' }}>
              <MapPin className="w-3 h-3 shrink-0" style={{ color: 'var(--accent-text)' }} />
              <span>
                Live context: {location.name}
                {weatherData ? ` · ${Math.round(weatherData.current.temp)}°C · ${weatherData.current.condition}` : ''}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setMessages([buildWelcomeMessage()])}
            className="p-2 rounded-lg surface-interactive transition-colors"
            style={{ color: 'var(--text-secondary)' }}
            aria-label="Clear chat history"
            title="Clear chat"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg surface-interactive transition-colors"
              style={{ color: 'var(--text-secondary)' }}
              aria-label="Close AI Assistant"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Quick Prompts */}
      <div
        className="px-4 py-2.5 border-b flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0"
        style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--surface-subtle)' }}
      >
        <span className="text-[11px] font-bold shrink-0" style={{ color: 'var(--text-secondary)' }}>
          Quick questions:
        </span>
        {SAMPLE_QUESTIONS.map((q, i) => (
          <button
            key={i}
            type="button"
            disabled={isLoading}
            onClick={() => handleSend(q)}
            className="px-2.5 py-1.5 rounded-lg text-[11px] font-medium border whitespace-nowrap transition-colors surface-interactive disabled:opacity-50"
            style={{
              backgroundColor: 'var(--card-solid)',
              borderColor: 'var(--border-color)',
              color: 'var(--text-primary)',
            }}
          >
            {q}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3.5">
        {messages.map((m) => {
          const isUser = m.sender === 'user';
          return (
            <div key={m.id} className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
              {!isUser && (
                <div
                  className="w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 mt-0.5"
                  style={{
                    backgroundColor: 'var(--badge-bg)',
                    borderColor: 'var(--border-color)',
                    color: 'var(--accent-text)',
                  }}
                >
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className="max-w-[82%] p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-wrap border"
                style={{
                  backgroundColor: isUser ? 'var(--btn-primary-bg)' : 'var(--surface-subtle)',
                  borderColor: isUser ? 'var(--btn-primary-bg)' : 'var(--border-color)',
                  color: isUser ? 'var(--btn-primary-text)' : 'var(--text-primary)',
                }}
              >
                {m.text}
                <div className="text-[10px] mt-1.5 text-right opacity-70 tabular-nums">{m.timestamp}</div>
              </div>

              {isUser && (
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                  style={{
                    backgroundColor: 'var(--btn-primary-bg)',
                    color: 'var(--btn-primary-text)',
                  }}
                >
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          );
        })}

        {isLoading && (
          <div className="flex gap-3 items-center">
            <div
              className="w-8 h-8 rounded-lg border flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--badge-bg)',
                borderColor: 'var(--border-color)',
                color: 'var(--accent-text)',
              }}
            >
              <Loader2 className="w-4 h-4 animate-spin" />
            </div>
            <div
              className="px-4 py-2.5 rounded-2xl border text-xs"
              style={{
                backgroundColor: 'var(--surface-subtle)',
                borderColor: 'var(--border-color)',
                color: 'var(--text-secondary)',
              }}
            >
              Checking live forecast for {location.name}...
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <div className="p-3 border-t" style={{ borderColor: 'var(--border-color)' }}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            aria-label="Ask weather question"
            placeholder={`Ask about weather in ${location.name}...`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 px-3.5 py-2.5 min-h-[42px] rounded-xl border text-xs sm:text-sm outline-none"
            style={{
              backgroundColor: 'var(--surface-subtle)',
              borderColor: 'var(--border-color)',
              color: 'var(--text-primary)',
            }}
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            aria-label="Send question"
            className="p-2.5 min-h-[42px] min-w-[42px] rounded-xl font-bold flex items-center justify-center disabled:opacity-40 transition-colors shrink-0"
            style={{
              backgroundColor: 'var(--btn-primary-bg)',
              color: 'var(--btn-primary-text)',
            }}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
        <div className="text-[10px] text-center mt-2" style={{ color: 'var(--text-secondary)' }}>
          Advice is grounded in live Open-Meteo data and never guarantees safety.
        </div>
      </div>
    </div>
  );
};

export const GeminiAssistantModal: React.FC = () => {
  const { isAssistantOpen, setIsAssistantOpen } = useWeather();

  useEffect(() => {
    if (!isAssistantOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsAssistantOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isAssistantOpen, setIsAssistantOpen]);

  if (!isAssistantOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setIsAssistantOpen(false);
      }}
    >
      <AssistantChatPanel onClose={() => setIsAssistantOpen(false)} />
    </div>
  );
};
