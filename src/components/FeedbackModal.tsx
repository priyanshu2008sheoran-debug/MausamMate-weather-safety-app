import React, { useState, useEffect } from 'react';
import { MessageSquarePlus, X, CheckCircle2, AlertTriangle, Send } from 'lucide-react';
import { useWeather } from '../context/WeatherContext';

const CONDITION_TYPES = [
  'Unexpected Rain / Drizzle',
  'Dense Fog / Reduced Visibility',
  'Severe Wind Squall / Storm',
  'Waterlogged Street / Flooding',
  'Temperature Discrepancy',
  'Hail / Ice Pellets',
  'Other Local Observation',
];

export const FeedbackModal: React.FC = () => {
  const { isFeedbackOpen, setIsFeedbackOpen, location } = useWeather();
  const [conditionType, setConditionType] = useState(CONDITION_TYPES[0]);
  const [observationLocation, setObservationLocation] = useState(location.name);
  const [approxTime, setApproxTime] = useState('Just now (past 15 mins)');
  const [description, setDescription] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Keep observationLocation synced whenever active city changes or modal opens
  useEffect(() => {
    if (isFeedbackOpen) {
      setObservationLocation(location.name);
      setError(null);
      setIsSubmitted(false);
    }
  }, [location.name, isFeedbackOpen]);

  useEffect(() => {
    if (!isFeedbackOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFeedbackOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isFeedbackOpen, setIsFeedbackOpen]);

  if (!isFeedbackOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!observationLocation.trim()) {
      setError('Please enter a location or neighborhood.');
      return;
    }

    const report = {
      id: `report-${Date.now()}`,
      conditionType,
      location: observationLocation.trim(),
      approxTime: approxTime.trim() || 'Just now',
      description: description.trim(),
      submittedAt: new Date().toISOString(),
    };

    try {
      const existing = JSON.parse(localStorage.getItem('mausammate_user_reports') || '[]');
      existing.push(report);
      localStorage.setItem('mausammate_user_reports', JSON.stringify(existing));
    } catch {
      // ignore storage quota edge case
    }

    setError(null);
    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      setDescription('');
      setIsFeedbackOpen(false);
    }, 1800);
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setIsFeedbackOpen(false);
      }}
    >
      <div
        className="w-full max-w-lg rounded-2xl border shadow-2xl p-6 relative overflow-hidden"
        style={{
          backgroundColor: 'var(--card-solid)',
          borderColor: 'var(--border-color)',
        }}
      >
        <div
          className="flex items-center justify-between pb-3 border-b mb-4"
          style={{ borderColor: 'var(--border-color)' }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'var(--badge-bg)', color: 'var(--accent-text)' }}
            >
              <MessageSquarePlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                Report Local Weather Conditions
              </h3>
              <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                User-submitted observation (does not replace official radar data).
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsFeedbackOpen(false)}
            aria-label="Close report modal"
            className="p-1.5 rounded-lg surface-interactive"
            style={{ color: 'var(--text-secondary)' }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isSubmitted ? (
          <div className="py-8 text-center space-y-2">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
            <h4 className="text-base font-bold text-emerald-600 dark:text-emerald-400">
              Observation Logged
            </h4>
            <p className="text-xs max-w-sm mx-auto" style={{ color: 'var(--text-secondary)' }}>
              Thank you! Your local observation for {observationLocation} has been saved locally.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                Observed Condition
              </label>
              <select
                value={conditionType}
                onChange={(e) => setConditionType(e.target.value)}
                className="w-full px-3 py-2.5 min-h-[40px] rounded-xl border text-xs sm:text-sm outline-none"
                style={{
                  backgroundColor: 'var(--surface-subtle)',
                  borderColor: 'var(--border-color)',
                  color: 'var(--text-primary)',
                }}
              >
                {CONDITION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  Location / Area
                </label>
                <input
                  type="text"
                  value={observationLocation}
                  onChange={(e) => setObservationLocation(e.target.value)}
                  placeholder="e.g. Gurugram, Sector 29"
                  className="w-full px-3 py-2.5 min-h-[40px] rounded-xl border text-xs sm:text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--surface-subtle)',
                    borderColor: 'var(--border-color)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  Observation Time
                </label>
                <input
                  type="text"
                  value={approxTime}
                  onChange={(e) => setApproxTime(e.target.value)}
                  className="w-full px-3 py-2.5 min-h-[40px] rounded-xl border text-xs sm:text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--surface-subtle)',
                    borderColor: 'var(--border-color)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                Additional Details (Optional)
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe rain intensity, visibility, or standing water..."
                className="w-full px-3 py-2.5 rounded-xl border text-xs outline-none resize-none"
                style={{
                  backgroundColor: 'var(--surface-subtle)',
                  borderColor: 'var(--border-color)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            {error && (
              <div className="p-2.5 rounded-lg border border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-300 text-xs flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsFeedbackOpen(false)}
                className="custom-btn-secondary text-xs min-h-[40px]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="custom-btn-primary text-xs flex items-center gap-1.5 min-h-[40px]"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit Observation</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
