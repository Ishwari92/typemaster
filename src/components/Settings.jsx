import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { CARET_STYLES, FONT_SIZE } from '../utils/storage.js';
import { playKeySound } from '../utils/sound.js';

function Row({ label, htmlFor, children }) {
  const Label = htmlFor ? 'label' : 'span';
  return (
    <div className="flex min-h-14 items-center justify-between gap-6 border-t border-line">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
    </div>
  );
}

function Switch({ label, checked, onChange }) {
  return (
    <Row label={label}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className="-mr-1 grid h-11 place-items-center px-1"
      >
        <span className={`flex h-6 w-11 items-center rounded-full p-1 transition-colors ${checked ? 'bg-accent' : 'bg-muted/50'}`}>
          <span className={`size-4 rounded-full bg-bg transition-transform ${checked ? 'translate-x-5' : ''}`} />
        </span>
      </button>
    </Row>
  );
}

function Choice({ label, options, value, onChange }) {
  return (
    <Row label={label}>
      <div role="group" aria-label={label} className="-mr-2 flex">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={value === option}
            onClick={() => onChange(option)}
            className={`min-h-11 px-2 font-medium capitalize transition-colors ${value === option ? 'text-accent' : 'text-muted hover:text-text'}`}
          >
            {option}
          </button>
        ))}
      </div>
    </Row>
  );
}

export default function Settings({ open, settings, onChange, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="settings-title"
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-lg border border-line bg-raised text-text backdrop:bg-black/60 open:animate-rise"
    >
      <div className="px-6 py-4">
        <div className="flex items-center justify-between pb-2">
          <h2 id="settings-title" className="text-lg font-semibold">Settings</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="-mr-3 grid size-11 place-items-center rounded-md text-muted hover:text-text"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <Choice label="Theme" options={['dark', 'light']} value={settings.theme} onChange={(v) => onChange('theme', v)} />
        <Choice label="Caret style" options={CARET_STYLES} value={settings.caret} onChange={(v) => onChange('caret', v)} />
        <Row label="Font size" htmlFor="font-size">
          <span className="flex items-center gap-3">
            <input
              id="font-size"
              type="range"
              {...FONT_SIZE}
              value={settings.fontSize}
              onChange={(event) => onChange('fontSize', Number(event.target.value))}
              className="w-32 accent-(--accent)"
            />
            <output htmlFor="font-size" className="w-11 text-right font-mono text-sm">{settings.fontSize}px</output>
          </span>
        </Row>
        <Switch
          label="Sound effects"
          checked={settings.sound}
          onChange={(v) => {
            onChange('sound', v);
            if (v) playKeySound(true);
          }}
        />
        <Switch label="Show live WPM" checked={settings.showWpm} onChange={(v) => onChange('showWpm', v)} />
        <Switch label="Show live accuracy" checked={settings.showAccuracy} onChange={(v) => onChange('showAccuracy', v)} />
      </div>
    </dialog>
  );
}
