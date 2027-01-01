import { KEY_ROWS, fingerOf } from '@typemaster/engine';

const FINGERS = { index: 'Index', middle: 'Middle', ring: 'Ring', little: 'Little' };
const INDENT = [0, 1.5, 1.75, 2.25]; // in keys, as on a real keyboard

/** The keyboard, with each finger's keys in its own color. Both hands mirror each other. */
export default function FingerMap() {
  return (
    <figure className="shot finger-map">
      <div role="img" aria-label="Keyboard with the keys of each finger in one color. The table below lists them.">
        {KEY_ROWS.map((row, i) => (
          <div key={i} className="finger-row" style={{ '--indent': INDENT[i] }}>
            {row.slice(0, i === 0 ? 12 : 11).map((key) => {
              const [hand, finger] = fingerOf(key).split(' ');
              return (
                <span key={key} data-finger={finger} data-hand={hand} data-bump={key === 'f' || key === 'j' || undefined}>
                  {key.toUpperCase()}
                </span>
              );
            })}
          </div>
        ))}
      </div>
      <ul className="finger-legend">
        {Object.entries(FINGERS).map(([finger, label]) => <li key={finger}><i data-finger={finger} /> {label}</li>)}
      </ul>
      <figcaption>The same color on the left and right means the same finger of each hand. F and J have a bump you can feel.</figcaption>
    </figure>
  );
}
