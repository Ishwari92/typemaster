import { useEffect, useEffectEvent } from 'react';
import { Heart } from 'lucide-react';

// The hidden input always holds this, so a key shows up as a change on phones too.
const SENTINEL = '\u200b';

export function Stat({ label, children }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="flex h-8 items-center font-mono text-2xl font-medium tabular-nums">{children}</dd>
    </div>
  );
}

export function Hearts({ left, of }) {
  return (
    <>
      <span className="sr-only">{left}</span>
      <span className="flex gap-1" aria-hidden="true">
        {Array.from({ length: of }, (_, i) => (
          <Heart key={i} size={18} className={i < left ? 'fill-wrong text-wrong' : 'text-muted'} />
        ))}
      </span>
    </>
  );
}

/** Takes the keys of a game, from a real or an on-screen keyboard. */
export function KeyInput({ ref, label, enabled, onKeys, onEscape, onFocus, onBlur }) {
  return (
    <input
      ref={ref}
      type="text"
      value={SENTINEL}
      onChange={(event) => enabled && onKeys([...event.target.value.replaceAll(SENTINEL, '')])}
      onKeyDown={(event) => {
        if (event.key === 'Escape') onEscape?.();
        else if (event.repeat || event.key.startsWith('Arrow')) event.preventDefault();
      }}
      onFocus={onFocus}
      onBlur={onBlur}
      onPaste={(event) => event.preventDefault()}
      onDrop={(event) => event.preventDefault()}
      tabIndex={enabled ? 0 : -1}
      autoComplete="off"
      autoCorrect="off"
      autoCapitalize="off"
      spellCheck={false}
      aria-label={label}
      className="pointer-events-none absolute inset-0 opacity-0"
      style={{ fontSize: 16 }}
    />
  );
}

/** Calls `onFrame` with the milliseconds since the last one, as long as the game runs. */
export function useFrames(running, onFrame) {
  const handle = useEffectEvent(onFrame);
  useEffect(() => {
    if (!running) return undefined;
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      handle(Math.max(0, now - last));
      last = now;
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [running]);
}

/** On phones the keyboard takes half the screen, so the game goes to the top. */
export function showGame(section) {
  if (window.matchMedia('(pointer: coarse)').matches) section.scrollIntoView();
}
