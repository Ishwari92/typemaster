import { useEffect, useRef, useState } from 'react';
import { Bomb, Heart, Pause, Play, RotateCcw, Snowflake, Star } from 'lucide-react';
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
const ICONS = { gold: Star, bomb: Bomb, ice: Snowflake, heart: Heart };
const NEWS = {
  2: 'Gold balloons: 50 points',
  3: 'Double balloons: two letters each',
  4: "Bombs: don't press them",
  5: 'Ice slows time, hearts heal',
};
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

function BalloonFace({ kind, letter }) {
  const Icon = ICONS[kind];
  return (
    <>
      {letter.toUpperCase()}
      {Icon && <Icon size={14} strokeWidth={2.5} className="balloon-icon" aria-hidden="true" />}
      {kind === 'double' && <span className="balloon-icon text-xs">×2</span>}
    </>
  );
}

function burstText({ kind, points }) {
  if (kind === 'bomb') return '−1 life';
  if (kind === 'heart') return '+1 life';
  if (kind === 'ice') return 'Slow!';
  return `+${points}`;
}

function Summary({ game, isBest, best, headingRef }) {
  const { score, popped, bestStreak } = game;
  const level = balloonLevel(popped);
  return (
    <>
      <h2 ref={headingRef} tabIndex={-1} className="text-lg font-semibold outline-none">
        {isBest ? 'New best score' : 'Game over'}
      </h2>
      <p className="mt-1 font-mono text-5xl font-semibold text-accent tabular-nums sm:text-6xl">{number.format(score)}</p>
      {!isBest && best > 0 && <p className="mt-1 text-sm text-muted">Your best is {number.format(best)}</p>}
      <p className="mt-3 text-sm">
        Level {level}, {popped} {popped === 1 ? 'balloon' : 'balloons'}, longest streak {bestStreak},{' '}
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
  const level = balloonLevel(game.popped);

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
    const next = [...event.target.value].reduce((state, char) => pressBalloonKey(state, char), game);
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
          <Stat label="Level">{level}</Stat>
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
        data-slow={(playing && game.slowMs > 0) || undefined}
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
            {game.balloons.map(({ id, letter, kind, x, y }) => (
              <div
                key={id}
                className="balloon"
                data-kind={kind}
                data-late={(y < LATE && (kind === 'plain' || kind === 'double')) || undefined}
                style={{ '--x': x, '--y': y, '--color': COLORS[id % COLORS.length] }}
              >
                <BalloonFace kind={kind} letter={letter} />
              </div>
            ))}
            {game.bursts.map(({ id, kind, x, y, points }) => (
              <div key={id} className="balloon balloon-burst" data-bad={kind === 'bomb' || undefined} style={{ '--x': x, '--y': y }} aria-hidden="true">
                {burstText({ kind, points })}
              </div>
            ))}
            {level > 1 && (
              <p key={level} role="status" className="balloon-news">
                <span className="block text-3xl font-bold text-accent">Level {level}</span>
                {NEWS[level] ?? 'Faster!'}
              </p>
            )}
            {game.livesLost > 0 && <div key={`hit-${game.livesLost}`} className="balloon-hit" aria-hidden="true" />}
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
