import { CalendarCheck, Keyboard } from 'lucide-react';
import Button from '../components/Button.jsx';
import PageLinks from '../components/PageLinks.jsx';
import { ARTICLE_PATHS, LANDING_PATHS } from '../site/pages.js';
import { navigate } from '../site/router.js';
import { summarize } from '@typemaster/engine';
import { formatAccuracy } from '../utils/format.js';
import { DURATIONS, WORD_COUNTS } from '../utils/storage.js';

function QuickStart({ label, mode, amounts, unit, onStart }) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-6 border-t border-line py-3">
      <h2 className="w-24 text-muted">{label}</h2>
      {amounts.map((amount) => (
        <button
          key={amount}
          type="button"
          aria-label={`Start a test of ${amount} ${unit}`}
          onClick={() => onStart(mode, amount)}
          className="min-h-11 min-w-11 text-left font-mono text-2xl font-medium transition-colors hover:text-accent"
        >
          {amount}
        </button>
      ))}
    </div>
  );
}

const TEXT_MODES = { quote: 'Quote', code: 'Code', weak: 'Weak keys' };

export default function Home({ history, onStart }) {
  const { count, averageWpm, highestWpm, averageAccuracy } = summarize(history);
  const start = (change) => {
    onStart(change);
    navigate('/test');
  };
  const startAmount = (mode, amount) => start({ mode, amount });

  return (
    <>
    <section className="flex min-h-[calc(100svh-11rem)] animate-rise flex-col items-start justify-center">
      <h1 className="text-5xl font-bold tracking-tight text-balance sm:text-7xl">
        How fast do you type?
      </h1>
      <p className="mt-5 max-w-prose text-lg text-muted">
        {count > 0
          ? `Your best is ${Math.round(highestWpm)} WPM. You average ${Math.round(averageWpm)} WPM at ${formatAccuracy(averageAccuracy)} accuracy.`
          : 'The clock starts on your first keystroke. Results stay on this device.'}
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button variant="primary" icon={Keyboard} onClick={() => navigate('/test')}>Start typing test</Button>
        <Button icon={CalendarCheck} onClick={() => navigate('/daily-typing-challenge')}>Daily Challenge</Button>
      </div>
      <div className="mt-14 w-full max-w-xl">
        <QuickStart label="Seconds" mode="time" amounts={DURATIONS} unit="seconds" onStart={startAmount} />
        <QuickStart label="Words" mode="words" amounts={WORD_COUNTS} unit="words" onStart={startAmount} />
        <div className="flex flex-wrap items-baseline gap-x-6 border-t border-line py-3">
          <h2 className="w-24 text-muted">Text</h2>
          {Object.entries(TEXT_MODES).map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              aria-label={`Start a ${label.toLowerCase()} test`}
              onClick={() => start({ mode })}
              className="min-h-11 min-w-11 text-left text-xl font-medium transition-colors hover:text-accent"
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-baseline gap-x-6 border-t border-line py-3">
          <h2 className="w-24 text-muted">Learn</h2>
          <a href="/typing-lessons" className="flex min-h-11 items-center text-xl font-medium transition-colors hover:text-accent">
            Typing lessons
          </a>
          <a href="/learn" className="flex min-h-11 items-center text-xl font-medium transition-colors hover:text-accent">
            Guides
          </a>
        </div>
        <div className="flex flex-wrap items-baseline gap-x-6 border-t border-line py-3">
          <h2 className="w-24 text-muted">Play</h2>
          <a href="/typing-games" className="flex min-h-11 items-center text-xl font-medium transition-colors hover:text-accent">
            Typing games
          </a>
          <a href="/typing-boss-battle" className="flex min-h-11 items-center text-xl font-medium transition-colors hover:text-accent">
            Boss battle
          </a>
        </div>
      </div>
    </section>
    <section className="mt-16">
      <h2 className="text-2xl font-bold tracking-tight">Find the right test</h2>
      <p className="mt-2 mb-6 max-w-prose text-muted">
        Each one is set up for a different goal, from the first keys to five minutes without a break.
      </p>
      <PageLinks paths={LANDING_PATHS} />
    </section>
    <section className="mt-16">
      <h2 className="mb-6 text-2xl font-bold tracking-tight">Learn to type better</h2>
      <PageLinks paths={ARTICLE_PATHS} />
    </section>
    </>
  );
}
