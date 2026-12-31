import { AtSign, Hash, Pencil } from 'lucide-react';
import { MIN_CHAR_ATTEMPTS } from '@typemaster/engine';
import {
  CODE_LANGUAGES, DIFFICULTIES, LANGUAGES, QUOTE_LENGTHS, quoteLengthsFor,
} from '@typemaster/content';
import Option from './Option.jsx';
import Select from './Select.jsx';
import { DURATIONS, WORD_COUNTS } from '../utils/storage.js';

const TEXT_MODES = { quote: 'Quote', code: 'Code', custom: 'Custom', weak: 'Weak keys' };

function Group({ label, children }) {
  return (
    <div role="group" aria-label={label} className="flex items-center">
      <span className="w-16 text-sm text-text sm:w-auto sm:pr-2">{label}</span>
      {children}
    </div>
  );
}

function AmountGroup({ label, mode, amounts, unit, config, onChange }) {
  return (
    <Group label={label}>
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
    </Group>
  );
}

function WordOptions({ config, onChange }) {
  const toggle = (key) => onChange({ ...config, [key]: !config[key] });
  const expert = config.difficulty === 'expert';
  const hint = expert ? 'Always on at expert level' : undefined;
  return (
    <>
      <Select
        label="Difficulty"
        value={config.difficulty}
        options={DIFFICULTIES}
        onChange={(difficulty) => onChange({ ...config, difficulty })}
      />
      <div role="group" aria-label="Extras" className="-ml-2 flex items-center">
        <Option active={config.punctuation || expert} disabled={expert} title={hint} onClick={() => toggle('punctuation')}>
          <AtSign size={15} aria-hidden="true" /> Punctuation
        </Option>
        <Option active={config.numbers || expert} disabled={expert} title={hint} onClick={() => toggle('numbers')}>
          <Hash size={15} aria-hidden="true" /> Numbers
        </Option>
      </div>
    </>
  );
}

/** Says what the practice text is made of, or why it isn't special yet. */
function PracticeFocus({ focus }) {
  const { keys, words } = focus;
  if (keys.length === 0 && words.length === 0) {
    return (
      <p className="py-2 text-sm text-muted">
        No weak keys found yet, so these are ordinary words. A key is judged after {MIN_CHAR_ATTEMPTS} attempts.
      </p>
    );
  }
  return (
    <p className="py-2 text-sm text-muted">
      Practicing: <span className="font-mono text-text">{[...keys.map(({ key }) => key), ...words].join('  ')}</span>
    </p>
  );
}

/** Picks the test: what to type on the first row, options for that mode below. */
export default function TimerSelector({ config, focus, onChange, onEditText }) {
  const { mode } = config;
  const usesLanguage = mode === 'time' || mode === 'words' || mode === 'quote' || mode === 'weak';

  const changeLanguage = (language) => {
    const quoteLength = quoteLengthsFor(language).includes(config.quoteLength) ? config.quoteLength : 'any';
    onChange({ ...config, language, quoteLength });
  };

  return (
    <div className="flex flex-col gap-y-1">
      <div className="flex flex-col flex-wrap gap-x-8 sm:flex-row sm:items-center">
        <AmountGroup label="Seconds" mode="time" amounts={DURATIONS} unit="seconds" config={config} onChange={onChange} />
        <AmountGroup label="Words" mode="words" amounts={WORD_COUNTS} unit="words" config={config} onChange={onChange} />
        <Group label="Text">
          {Object.entries(TEXT_MODES).map(([key, label]) => (
            <Option key={key} active={mode === key} onClick={() => onChange({ ...config, mode: key })}>
              {label}
            </Option>
          ))}
        </Group>
      </div>
      <div className="flex min-h-10 flex-wrap items-center gap-x-6">
        {usesLanguage && (
          <Select label="Language" value={config.language} options={LANGUAGES} onChange={changeLanguage} />
        )}
        {(mode === 'time' || mode === 'words') && <WordOptions config={config} onChange={onChange} />}
        {mode === 'quote' && (
          <Select
            label="Length"
            value={config.quoteLength}
            options={Object.fromEntries(quoteLengthsFor(config.language).map((key) => [key, QUOTE_LENGTHS[key]]))}
            onChange={(quoteLength) => onChange({ ...config, quoteLength })}
          />
        )}
        {mode === 'code' && (
          <Select
            label="Language"
            value={config.codeLanguage}
            options={CODE_LANGUAGES}
            onChange={(codeLanguage) => onChange({ ...config, codeLanguage })}
          />
        )}
        {mode === 'weak' && focus && <PracticeFocus focus={focus} />}
        {mode === 'custom' && (
          <button
            type="button"
            onClick={onEditText}
            className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-text"
          >
            <Pencil size={15} aria-hidden="true" /> Edit text
          </button>
        )}
      </div>
    </div>
  );
}
