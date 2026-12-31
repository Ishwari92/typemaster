import { Target } from 'lucide-react';
import { MIN_CHAR_ATTEMPTS, MIN_WORD_ATTEMPTS } from '@typemaster/engine';
import { formatAccuracy, keyName } from '../../utils/format.js';
import Button from '../Button.jsx';

function WeakList({ title, items, empty, describe }) {
  const highest = Math.max(...items.map((item) => item.rate));
  return (
    <div className="min-w-0">
      <h3 className="font-medium">{title}</h3>
      {items.length === 0 ? (
        <p className="mt-2 text-sm text-muted">{empty}</p>
      ) : (
        <ol className="mt-3 flex flex-col gap-3">
          {items.map((item) => (
            <li key={item.key}>
              <div className="flex items-baseline justify-between gap-4">
                <span className="min-w-0 font-mono text-lg font-medium break-words">{keyName(item.key)}</span>
                <span className="shrink-0 text-right text-sm text-muted">
                  <span className="font-mono text-text tabular-nums">{formatAccuracy(item.rate)}</span>{' '}
                  missed, {item.errors} of {item.attempts}
                </span>
              </div>
              <div
                className="mt-1 h-1.5 rounded-r-full bg-[var(--chart-1)]"
                style={{ width: `${(item.rate / highest) * 100}%` }}
                aria-hidden="true"
              />
              {describe?.(item)}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export default function WeakSpots({ weak, onPractice }) {
  if (!weak) return null; // loads in a few milliseconds

  const { tests, analyzed } = weak;
  const without = tests - analyzed;
  return (
    <section>
      <h2 className="text-lg font-semibold">Mistakes to work on</h2>
      <p className="text-sm text-muted">
        {analyzed === 0
          ? 'Your saved tests hold totals only. New tests will show which characters and words trip you up.'
          : `From your latest ${tests === 1 ? 'test' : `${tests} tests`}, including mistakes you corrected.${
              without > 0 ? ` ${without} of them hold totals only and can't be included.` : ''
            }`}
      </p>
      {analyzed > 0 && (
        <div className="mt-6 grid gap-10 md:grid-cols-2">
          <WeakList
            title="Characters"
            items={weak.chars}
            empty={
              weak.enoughChars
                ? 'No character is causing repeated mistakes.'
                : `Keep typing. A character is judged after ${MIN_CHAR_ATTEMPTS} attempts.`
            }
            describe={(item) =>
              item.typedInstead !== null && (
                <p className="mt-1 text-sm text-muted">
                  Most often typed instead: <span className="font-mono text-text">{keyName(item.typedInstead)}</span>
                </p>
              )
            }
          />
          <WeakList
            title="Words"
            items={weak.words}
            empty={
              weak.enoughWords
                ? 'No word is causing repeated mistakes.'
                : `Keep typing. A word is judged after ${MIN_WORD_ATTEMPTS} attempts.`
            }
          />
        </div>
      )}
      {weak.chars.length + weak.words.length > 0 && (
        <Button variant="primary" icon={Target} className="mt-8" onClick={onPractice}>Practice these</Button>
      )}
    </section>
  );
}
