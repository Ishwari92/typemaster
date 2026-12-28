import { useEffect, useMemo, useRef, useState } from 'react';
import { Heart, Pause, Play, RotateCcw } from 'lucide-react';
import { DIFFICULTIES, LANGUAGES, wordOptions } from '@typemaster/content';
import {
  BUBBLE_LIVES, bubbleLevel, bubbleMultiplier, bubbleTarget, createBubbleGame, isBubbleGameOver, normalizeText,
  releaseBubble, stepBubbles, summarizeBubbles, typeBubble,
} from '@typemaster/engine';
import { formatAccuracy } from '../../utils/format.js';
import { playKeySound } from '../../utils/sound.js';
import { loadBubbles, loadSettings, saveBubbles } from '../../utils/storage.js';
import Button from '../Button.jsx';
import Select from '../Select.jsx';

const LATE = 0.25; // the share of the field where bubbles turn red
const LEVELS = Object.fromEntries(Object.entries(DIFFICULTIES).filter(([key]) => key !== 'expert')); // expert adds punctuation
const number = new Intl.NumberFormat();

// The hidden input always starts with this, so backspace is noticed on phones too.
const SENTINEL = ' ';
// What a dead key shows before its letter arrives, as in ´ then é.
const DEAD_KEY_MARK = /^[\u00b4`^~\u00a8\u02c6\u02dc]$/;

function Bubble({ bubble, typed = 0, isTarget = false }) {
  const letters = [...bubble.word];
  return (
    <div
      className="bubble"
      data-target={isTarget || undefined}
      data-late={bubble.y < LATE || undefined}
      style={{ '--x': bubble.x, '--y': bubble.y, '--letters': letters.length }}
    >
      <span>
        <span className="text-accent">{letters.slice(0, typed).join('')}</span>
        {letters.slice(typed).join('')}
      </span>
    </div>
  );
}

function Stat({ label, children }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="flex h-8 items-center font-mono text-2xl font-medium tabular-nums">{children}</dd>
    </div>
  );
}

function Summary({ game, isBest, best, headingRef }) {
  const { score, popped, bestStreak, accuracy } = summarizeBubbles(game);
  return (
    <>
      <h2 ref={headingRef} tabIndex={-1} className="text-lg font-semibold outline-none">
        {isBest ? 'New best score' : 'Game over'}
      </h2>
      <p className="mt-1 font-mono text-5xl font-semibold text-accent tabular-nums sm:text-6xl">{number.format(score)}</p>
      {!isBest && best > 0 && <p className="mt-1 text-sm text-muted">Your best is {number.format(best)}</p>}
      <p className="mt-3 text-sm">
        {popped} {popped === 1 ? 'bubble' : 'bubbles'}, longest streak {bestStreak}, {formatAccuracy(accuracy)} accuracy
      </p>
    </>
  );
}

export default function BubbleGame() {
  const [saved, setSaved] = useState(loadBubbles);
  const [game, setGame] = useState(createBubbleGame);
  const [status, setStatus] = useState('ready'); // 'ready', 'playing' or 'paused'
  const [mark, setMark] = useState('');
  const [previousBest, setPreviousBest] = useState(0);
  const sectionRef = useRef(null);
  const inputRef = useRef(null);
  const headingRef = useRef(null);

  const { language, difficulty, best } = saved;
  const key = `${language}:${difficulty}`;
  const words = useMemo(
    () => wordOptions({ language, difficulty }).wordList.filter((word) => word.length > 1),
    [language, difficulty],
  );
  const over = isBubbleGameOver(game);
  const playing = status === 'playing' && !over;
  const target = bubbleTarget(game);
  const typedText = target ? [...target.word].slice(0, game.typed).join('') : '';

  useEffect(() => {
    if (!playing) return undefined;
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const ms = Math.max(0, now - last);
      last = now;
      setGame((current) => stepBubbles(current, ms, { words }));
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing, words]);

  // Focus the heading, not the button: a space still in flight must not start a new game.
  useEffect(() => {
    if (over) headingRef.current?.focus({ preventScroll: true });
  }, [over]);

  const change = (changes) => {
    const next = { ...saved, ...changes };
    setSaved(next);
    saveBubbles(next);
    setGame(createBubbleGame());
    setStatus('ready');
  };

  const play = () => {
    if (status !== 'paused' || over) {
      setPreviousBest(best[key] ?? 0);
      setGame(createBubbleGame());
    }
    setMark('');
    setStatus('playing');
    inputRef.current.focus({ preventScroll: true });
    // On phones the keyboard takes half the screen, so the game goes to the top.
    if (window.matchMedia('(pointer: coarse)').matches) sectionRef.current.scrollIntoView();
  };

  const type = (next) => {
    setGame(next);
    if (next.score > (best[key] ?? 0)) {
      const updated = { ...saved, best: { ...best, [key]: next.score } };
      setSaved(updated);
      saveBubbles(updated);
    }
  };

  // Compares the new value with what is already typed, which also works with on-screen keyboards.
  const handleChange = (event) => {
    const value = normalizeText(event.target.value);
    setMark('');
    if (!playing) return;
    if (!value.startsWith(SENTINEL) || value.length <= SENTINEL.length + typedText.length - 1) {
      type(releaseBubble(game));
      return;
    }
    const added = [...value.slice(SENTINEL.length + typedText.length)];
    if (event.nativeEvent.isComposing && added.length === 1 && DEAD_KEY_MARK.test(added[0])) {
      setMark(added[0]);
      return;
    }
    const next = added.reduce(typeBubble, game);
    if (loadSettings().sound && next !== game) playKeySound(next.incorrect === game.incorrect);
    type(next);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') setStatus('paused');
    else if (event.repeat || event.key.startsWith('Arrow')) event.preventDefault();
  };

  const isBest = over && game.score > previousBest;

  return (
    <section ref={sectionRef} aria-label="Bubble game" className="scroll-mt-3">
      <div className={`mb-3 flex flex-wrap gap-x-6 ${playing ? 'opacity-30 max-sm:hidden' : ''}`}>
        <Select label="Difficulty" value={difficulty} options={LEVELS} disabled={playing} onChange={(value) => change({ difficulty: value })} />
        <Select label="Language" value={language} options={LANGUAGES} disabled={playing} onChange={(value) => change({ language: value })} />
      </div>

      <div className="flex items-end justify-between gap-4">
        <dl className="flex gap-x-4 sm:gap-x-12">
          <Stat label="Score">
            <span className="min-w-[5ch] text-accent">{number.format(game.score)}</span>
          </Stat>
          <Stat label="Lives">
            <span className="sr-only">{game.lives}</span>
            <span className="flex gap-1" aria-hidden="true">
              {Array.from({ length: BUBBLE_LIVES }, (_, i) => (
                <Heart key={i} size={18} className={i < game.lives ? 'fill-wrong text-wrong' : 'text-muted'} />
              ))}
            </span>
          </Stat>
          <Stat label="Level">{bubbleLevel(game.popped)}</Stat>
          <Stat label="Bonus">×{bubbleMultiplier(game.streak)}</Stat>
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
        className="bubble-field mt-3"
        onMouseDown={(event) => {
          if (!playing) return;
          event.preventDefault(); // keeps the keyboard with the game
          inputRef.current.focus({ preventScroll: true });
        }}
      >
        <input
          ref={inputRef}
          type="text"
          value={SENTINEL + typedText + mark}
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
          aria-label="Type a word to pop its bubble"
          className="pointer-events-none absolute inset-0 opacity-0"
          style={{ fontSize: 16 }}
        />
        {!over && status !== 'ready' && (
          <div className={status === 'paused' ? 'opacity-20' : ''}>
            {game.bubbles.map((bubble) => (
              <Bubble
                key={bubble.id}
                bubble={bubble}
                isTarget={bubble.id === game.targetId}
                typed={bubble.id === game.targetId ? game.typed : 0}
              />
            ))}
            {game.bursts.map((burst) => (
              <div
                key={burst.id}
                className="bubble bubble-burst"
                style={{ '--x': burst.x, '--y': burst.y, '--letters': [...burst.word].length }}
                aria-hidden="true"
              >
                +{burst.points}
              </div>
            ))}
          </div>
        )}
        {!playing && (
          <div className="absolute inset-0 grid place-items-center p-5 text-center">
            <div>
              {over && <Summary game={game} isBest={isBest} best={best[key] ?? 0} headingRef={headingRef} />}
              {!over && status === 'paused' && <h2 className="text-lg font-semibold">Paused</h2>}
              {!over && status === 'ready' && (
                <p className="max-w-xs text-muted">
                  Type a word to pop its bubble. Three that reach the top end the game.
                  {best[key] > 0 && ` Your best is ${number.format(best[key])}.`}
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
