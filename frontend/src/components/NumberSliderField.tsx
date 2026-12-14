import { useState } from 'react';

interface NumberSliderFieldProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unitLabel: string;
  formattedHelper?: string;
  description: string;
  onChange: (nextValue: number) => void;
}

export function NumberSliderField({
  id,
  label,
  value,
  min,
  max,
  step,
  unitLabel,
  formattedHelper,
  description,
  onChange,
}: NumberSliderFieldProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [draft, setDraft] = useState(String(value));

  const handleNumericChange = (raw: string) => {
    setDraft(raw);
    if (raw.trim() === '') return;
    const parsed = Number(raw);
    if (Number.isNaN(parsed)) return;
    if (parsed >= min && parsed <= max) {
      onChange(parsed);
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    const parsed = Number(draft);
    if (draft.trim() === '' || Number.isNaN(parsed)) {
      onChange(min);
      setDraft(String(min));
      return;
    }
    const clamped = Math.max(min, Math.min(max, parsed));
    onChange(clamped);
    setDraft(String(clamped));
  };

  return (
    <div className="rounded-xl border border-vg-border bg-vg-card p-4 transition-colors hover:border-vg-border-hover">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <label htmlFor={id} className="block text-xs font-semibold text-vg-text">
            {label}
          </label>
          <p className="mt-0.5 text-[11px] text-vg-muted">{description}</p>
        </div>

        <div className="flex items-center gap-1.5">
          <input
            id={id}
            type="number"
            min={min}
            max={max}
            step={step}
            value={isFocused ? draft : value}
            onFocus={() => {
              setIsFocused(true);
              setDraft(String(value));
            }}
            onBlur={handleBlur}
            onChange={(e) => handleNumericChange(e.target.value)}
            className="w-32 rounded-lg border border-vg-border bg-vg-input px-2.5 py-1.5 text-right font-mono text-xs font-medium text-vg-cyan focus:border-vg-cyan focus:outline-none"
          />
          <span className="w-10 text-[11px] font-medium text-vg-muted">{unitLabel}</span>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={Math.min(max, Math.max(min, value))}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label={`${label} slider`}
          className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-vg-input accent-cyan-400"
        />
      </div>

      <div className="mt-1.5 flex items-center justify-between text-[11px] text-vg-muted/80">
        <span>
          Range: {min.toLocaleString('en-IN')} – {max.toLocaleString('en-IN')} {unitLabel}
        </span>
        {formattedHelper ? (
          <span className="font-mono text-vg-cyan/90">{formattedHelper}</span>
        ) : null}
      </div>
    </div>
  );
}
