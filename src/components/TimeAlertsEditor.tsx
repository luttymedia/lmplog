import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { PRESET_ALERT_MINUTES, normalizeTimeAlerts } from '../lib/timeAlerts';

interface TimeAlertsEditorProps {
  value: number[];
  onChange: (alerts: number[]) => void;
}

export function TimeAlertsEditor({ value, onChange }: TimeAlertsEditorProps) {
  const [customInput, setCustomInput] = useState('');

  const togglePreset = (minute: number) => {
    if (value.includes(minute)) {
      onChange(value.filter(m => m !== minute));
    } else {
      onChange(normalizeTimeAlerts([...value, minute]));
    }
  };

  const addCustom = () => {
    const parsed = parseInt(customInput, 10);
    if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 999) return;
    onChange(normalizeTimeAlerts([...value, parsed]));
    setCustomInput('');
  };

  const removeMinute = (minute: number) => {
    onChange(value.filter(m => m !== minute));
  };

  return (
    <div className="space-y-3">
      {/* Quick-add presets */}
      <div className="flex flex-wrap gap-1.5">
        {PRESET_ALERT_MINUTES.map(min => {
          const active = value.includes(min);
          return (
            <button
              key={min}
              type="button"
              onClick={() => togglePreset(min)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors border ${
                active
                  ? 'bg-amber-500/20 border-amber-400/60 text-amber-300'
                  : 'bg-white/5 border-white/10 text-white/60 hover:text-white hover:bg-white/10'
              }`}
            >
              {min}m
            </button>
          );
        })}
      </div>

      {/* Custom minute input */}
      <div className="flex gap-2">
        <input
          type="number"
          inputMode="numeric"
          min={1}
          max={999}
          value={customInput}
          onChange={e => setCustomInput(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addCustom();
            }
          }}
          placeholder="Custom minutes..."
          className="flex-1 px-3 py-2 bg-white/5 rounded-xl text-sm border border-transparent focus:border-amber-400/50 outline-none text-white placeholder-white/25 transition-colors"
        />
        <button
          type="button"
          onClick={addCustom}
          disabled={!customInput || parseInt(customInput, 10) <= 0}
          className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed text-white text-xs font-bold flex items-center gap-1 transition-colors"
        >
          <Plus size={14} />
          Add
        </button>
      </div>

      {/* Active alerts summary */}
      {value.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {value.map(min => (
            <span
              key={min}
              className="inline-flex items-center gap-1 pl-2.5 pr-1.5 py-1 rounded-full bg-amber-500 text-black text-xs font-bold"
            >
              {min} MIN
              <button
                type="button"
                onClick={() => removeMinute(min)}
                className="p-0.5 rounded-full hover:bg-black/15 transition-colors"
                aria-label={`Remove ${min} minute alert`}
              >
                <X size={12} strokeWidth={2.5} />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
