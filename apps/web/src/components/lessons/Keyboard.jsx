import { FINGERS, KEY_ROWS, fingerOf } from '@typemaster/engine';

const HOME_BUMPS = ['f', 'j'];
const THUMB = 'thumb';
const HANDS = [...FINGERS.slice(0, 4), THUMB, ...FINGERS.slice(4)];

/** The keys around each row, with widths in keys. Every row is 15 keys wide. */
const ROWS = [
  [...KEY_ROWS[0], { label: '', width: 2 }],
  [{ label: '', width: 1.5 }, ...KEY_ROWS[1].slice(0, -1), { label: '\\', key: '\\', width: 1.5 }],
  [{ label: '', width: 1.75 }, ...KEY_ROWS[2], { label: '', width: 2.25 }],
  [{ label: 'Shift', shift: 'left', width: 2.25 }, ...KEY_ROWS[3], { label: 'Shift', shift: 'right', width: 2.75 }],
  [{ width: 4, gap: true }, { label: 'Space', key: ' ', width: 7 }, { width: 4, gap: true }],
].map((row) => row.map((item) => (typeof item === 'string' ? { label: item, key: item, width: 1 } : item)));

const sentence = (text) => text[0].toUpperCase() + text.slice(1);

/** "Left ring finger" or "Right index finger, with the left Shift". */
export function describeStroke({ finger, shift }) {
  const name = finger === THUMB ? 'Either thumb' : `${sentence(finger)} finger`;
  return shift ? `${name}, holding the ${shift} Shift` : name;
}

/** A picture of the keyboard that points out the next key and its finger. `known` are the keys taught so far. */
export default function Keyboard({ stroke, known }) {
  const isActive = (finger) =>
    finger === stroke?.finger || (stroke?.shift && finger === `${stroke.shift} little`);

  return (
    <div className="lesson-keyboard" aria-hidden="true">
      <div className="keyboard">
        {ROWS.map((row, i) => (
          <div key={i} className="keyboard-row">
            {row.map(({ label, key, shift, width, gap }, j) => (
              <span
                key={j}
                className={gap ? undefined : 'keyboard-key'}
                style={{ flexGrow: width }}
                data-next={(stroke && (key ? key === stroke.key : shift && shift === stroke.shift)) || undefined}
                data-finger={(key && stroke && fingerOf(key) === stroke.finger) || undefined}
                data-known={(key && known.has(key)) || undefined}
                data-bump={HOME_BUMPS.includes(key) || undefined}
              >
                {/^[a-z]$/.test(label) ? label.toUpperCase() : label}
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className="fingers">
        {HANDS.map((finger) => (
          <span key={finger} data-finger-name={finger} data-active={isActive(finger) || undefined} />
        ))}
      </div>
    </div>
  );
}
