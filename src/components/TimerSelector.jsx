import { AtSign, Hash } from 'lucide-react';
import { DURATIONS, WORD_COUNTS } from '../utils/storage.js';

function Option({ active, children, ...props }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={`inline-flex min-h-10 min-w-10 items-center justify-center gap-1.5 rounded-md px-2 text-sm font-medium transition-colors ${
        active ? 'text-accent' : 'text-muted hover:text-text'
      }`}
      {...props}
    >
      {children}
    </button>
  );
}

function AmountGroup({ label, mode, amounts, unit, config, onChange }) {
  return (
    <div role="group" aria-label={label} className="flex items-center">
      <span className="w-16 text-sm text-text sm:w-auto sm:pr-2">{label}</span>
      {amounts.map((amount) => (
        <Option
          key={amount}
          active={config.mode === mode && config.amount === amount}
          aria-label={`${amount} ${unit}`}
          onClick={() => onChange({ ...config, mode, amount })}
        >
          {amount}
        </Option>
      ))}
    </div>
  );
}

export default function TimerSelector({ config, onChange }) {
  const toggle = (key) => onChange({ ...config, [key]: !config[key] });
  return (
    <div className="flex flex-col flex-wrap gap-x-8 sm:flex-row sm:items-center">
      <AmountGroup label="Seconds" mode="time" amounts={DURATIONS} unit="seconds" config={config} onChange={onChange} />
      <AmountGroup label="Words" mode="words" amounts={WORD_COUNTS} unit="words" config={config} onChange={onChange} />
      <div role="group" aria-label="Extras" className="-ml-2 flex items-center">
        <Option active={config.punctuation} onClick={() => toggle('punctuation')}>
          <AtSign size={15} aria-hidden="true" /> Punctuation
        </Option>
        <Option active={config.numbers} onClick={() => toggle('numbers')}>
          <Hash size={15} aria-hidden="true" /> Numbers
        </Option>
      </div>
    </div>
  );
}
