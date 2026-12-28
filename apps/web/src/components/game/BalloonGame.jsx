import { useEffect, useRef, useState } from 'react';
import { Heart, Pause, Play, RotateCcw } from 'lucide-react';
import {
  BALLOON_LIVES, balloonAccuracy, balloonLevel, balloonMultiplier, createBalloonGame, isBalloonGameOver,
  pressBalloonKey, stepBalloons,
} from '@typemaster/engine';
import { formatAccuracy } from '../../utils/format.js';
import { playKeySound } from '../../utils/sound.js';
import { loadBalloons, loadSettings, saveBalloons } from '../../utils/storage.js';
import Button from '../Button.jsx';
import Select from '../Select.jsx';

const DIFFICULTIES = { easy: 'Easy: home row', medium: 'Medium: all letters', hard: 'Hard: all letters, faster' };
const COLORS = ['#f2a65a', '#8cc7e8', '#a9d36f', '#f29fb7', '#e8c547', '#b9a5ec']; // dark letters are readable on each
const LATE = 0.25; // the share of the field where balloons get a red outline
const number = new Intl.NumberFormat();

// The hidden input always holds this, so a letter shows up as a change on phones too.
const SENTINEL = ' ';

function Stat({ label, children }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="flex h-8 items-center font-mono text-2xl font-medium tabular-nums">{children}</dd>
    </div>
  );
}

function Summary({ game, isBest, best, headingRef }) {
  const { score, popped, bestStreak } = game;
  return (
    <>
      <h2 ref={headingRef} tabIndex={-1} className="text-lg font-semibold outline-none">
        {isBest ? 'New best score' : 'Game over'}
      </h2>
      <p className="mt-1 font-mono text-5xl font-semibold text-accent tabular-nums sm:text-6xl">{number.format(score)}</p>
      {!isBest && best > 0 && <p className="mt-1 text-sm text-muted">Your best is {number.format(best)}</p>}
      <p className="mt-3 text-sm">
        {popped} {popped === 1 ? 'balloon' : 'balloons'}, longest streak {bestStreak},{' '}
        {formatAccuracy(balloonAccuracy(game))} accuracy
      </p>
    </>
  );
}

export default function BalloonGame() {
  const [saved, setSaved] = useState(loadBalloons);
  const { difficulty, best } = saved;
  const [game, setGame] = useState(() => createBalloonGame(difficulty));
  const [status, setStatus] = useState('ready'); // 'ready', 'playing' or 'paused'
  const [previousBest, setPreviousBest] = useState(0);
  const sectionRef = useRef(null);
  const inputRef = useRef(null);
  const headingRef = useRef(null);
  const over = isBalloonGameOver(game);
  const playing = status === 'playing' && !over;

  useEffect(() => {
    if (!playing) return undefined;
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const ms = Math.max(0, now - last);
      last = now;
      setGame((current) => stepBalloons(current, ms));
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  // Focus the heading, not the button: a key still in flight must not start a new game.
  useEffect(() => {
    if (over) headingRef.current?.focus({ preventScroll: true });
  }, [over]);

  const changeDifficulty = (value) => {
    const next = { ...saved, difficulty: value };
    setSaved(next);
    saveBalloons(next);
    setGame(createBalloonGame(value));
    setStatus('ready');
  };

  const play = () => {
    if (status !== 'paused' || over) {
      setPreviousBest(best[difficulty] ?? 0);
      setGame(createBalloonGame(difficulty));
    }
    setStatus('playing');
    inputRef.current.focus({ preventScroll: true });
    // On phones the keyboard takes half the screen, so the game goes to the top.
    if (window.matchMedia('(pointer: coarse)').matches) sectionRef.current.scrollIntoView();
  };

  // Reads the input's new value, which works with on-screen keyboards as well.
  const handleChange = (event) => {
    if (!playing) return;
    const next = [...event.target.value].reduce(pressBalloonKey, game);
    if (next === game) return;
    setGame(next);
    if (loadSettings().sound) playKeySound(next.incorrect === game.incorrect);
    if (next.score > (best[difficulty] ?? 0)) {
      const updated = { ...saved, best: { ...best, [difficulty]: next.score } };
      setSaved(updated);
      saveBalloons(updated);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') setStatus('paused');
    else if (event.repeat || event.key.startsWith('Arrow')) event.preventDefault();
  };

  return (
    <section ref={sectionRef} aria-label="Balloon game" className="scroll-mt-3">
      <div className={`mb-3 ${playing ? 'opacity-30 max-sm:hidden' : ''}`}>
        <Select label="Difficulty" value={difficulty} options={DIFFICULTIES} disabled={playing} onChange={changeDifficulty} />
      </div>

      <div className="flex items-end justify-between gap-4">
        <dl className="flex gap-x-4 sm:gap-x-12">
          <Stat label="Score">
            <span className="min-w-[5ch] text-accent">{number.format(game.score)}</span>
          </Stat>
          <Stat label="Lives">
            <span className="sr-only">{game.lives}</span>
            <span className="flex gap-1" aria-hidden="true">
              {Array.from({ length: BALLOON_LIVES }, (_, i) => (
                <Heart key={i} size={18} className={i < game.lives ? 'fill-wrong text-wrong' : 'text-muted'} />
              ))}
            </span>
          </Stat>
          <Stat label="Level">{balloonLevel(game.popped)}</Stat>
          <Stat label="Bonus">×{balloonMultiplier(game.streak)}</Stat>
        </dl>
        <button
          type="button"
          onClick={() => setStatus('paused')}
          aria-label="Pause"
          title="Pause (Esc)"
          className={`-mr-3 grid size-11 place-items-center rounded-md text-muted hover:text-text ${playing ? '' : 'invisible'}`}
        >
          <Pause size={20} aria-hidden="true" />
        </button>
      </div>

      <div
        className="balloon-field mt-3"
        onMouseDown={(event) => {
          if (!playing) return;
          event.preventDefault(); // keeps the keyboard with the game
          inputRef.current.focus({ preventScroll: true });
        }}
      >
        <input
          ref={inputRef}
          type="text"
          value={SENTINEL}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onBlur={() => playing && setStatus('paused')}
          onPaste={(event) => event.preventDefault()}
          onDrop={(event) => event.preventDefault()}
          tabIndex={playing ? 0 : -1}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label="Press the letter on a balloon to pop it"
          className="pointer-events-none absolute inset-0 opacity-0"
          style={{ fontSize: 16 }}
        />
        {!over && status !== 'ready' && (
          <div className={status === 'paused' ? 'opacity-20' : ''}>
            {game.balloons.map(({ id, letter, x, y }) => (
              <div
                key={id}
                className="balloon"
                data-late={y < LATE || undefined}
                style={{ '--x': x, '--y': y, '--balloon': COLORS[id % COLORS.length] }}
              >
                {letter.toUpperCase()}
              </div>
            ))}
            {game.bursts.map(({ id, x, y, points }) => (
              <div key={id} className="balloon balloon-burst" style={{ '--x': x, '--y': y }} aria-hidden="true">
                +{points}
              </div>
            ))}
          </div>
        )}
        {!playing && (
          <div className="absolute inset-0 grid place-items-center p-5 text-center">
            <div>
              {over && (
                <Summary game={game} isBest={game.score > previousBest} best={best[difficulty] ?? 0} headingRef={headingRef} />
              )}
              {!over && status === 'paused' && <h2 className="text-lg font-semibold">Paused</h2>}
              {!over && status === 'ready' && (
                <p className="max-w-xs text-muted">
                  Press the letter on a balloon to pop it. Three that reach the top end the game.
                  {best[difficulty] > 0 && ` Your best is ${number.format(best[difficulty])}.`}
                </p>
              )}
              <Button variant="primary" icon={over ? RotateCcw : Play} className="mt-5" onClick={play}>
                {over ? 'Play again' : status === 'paused' ? 'Continue' : 'Start game'}
              </Button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
