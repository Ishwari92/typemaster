import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Flag, Ghost, Keyboard, MessageCircle, Play, RotateCcw, Share2, Shuffle } from 'lucide-react';
import { RACE_WORD_LIST } from '@typemaster/content';
import {
  createRace, decodeRace, encodeRace, ghostProgress, newRaceSeed, paceGhost, pressRaceKey, raceAccuracy, raceText, raceWpm,
} from '@typemaster/engine';
import { formatAccuracy } from '../../utils/format.js';
import { loadGames, saveGame } from '../../utils/gameStorage.js';
import { SHARE_MESSAGES, shareText } from '../../utils/share.js';
import { playKeySound } from '../../utils/sound.js';
import { loadSettings } from '../../utils/storage.js';
import Button from '../Button.jsx';
import Select from '../Select.jsx';
import { KeyInput, showGame, useFrames } from './parts.jsx';

const PACES = [20, 30, 40, 50, 60, 80, 100];
const DEFAULT_PACE = '30';
const textOf = (seed) => raceText(seed, RACE_WORD_LIST);
const wpmOf = ({ seed, times }) => raceWpm(textOf(seed), times.at(-1));

/** The ghost in the page's address, if somebody sent one. */
function friendGhost() {
  const code = typeof window === 'undefined' ? '' : window.location.hash.replace(/^#race=/, '');
  return code ? decodeRace(code, RACE_WORD_LIST) : null;
}

function Lane({ icon: Icon, name, progress, you }) {
  return (
    <div className="race-lane" data-you={you || undefined}>
      <span className="text-sm text-muted">{name}</span>
      <div className="race-track">
        <span className="race-runner" style={{ '--at': Math.min(1, progress) }}><Icon size={22} aria-hidden="true" /></span>
        <Flag size={18} className="race-flag" aria-hidden="true" />
      </div>
    </div>
  );
}

export default function RaceGame() {
  const [best, setBest] = useState(() => loadGames().race);
  const [friend, setFriend] = useState(friendGhost);
  const [rival, setRival] = useState(() => (best ? 'best' : DEFAULT_PACE));
  const [seed, setSeed] = useState(() => friend?.seed ?? newRaceSeed());
  const [race, setRace] = useState(() => createRace(textOf(seed)));
  const [started, setStarted] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [focused, setFocused] = useState(false);
  const [ghost, setGhost] = useState(null); // fixed at the start, as a new best changes the saved one
  const [message, setMessage] = useState('');
  const sectionRef = useRef(null);
  const inputRef = useRef(null);
  const headingRef = useRef(null);
  const { finished } = race;
  const running = race.startedAt !== null && !finished;

  useFrames(running, () => setElapsed(performance.now() - race.startedAt));

  useEffect(() => {
    if (finished) headingRef.current?.focus({ preventScroll: true });
  }, [finished]);

  const prepare = (nextSeed) => {
    setSeed(nextSeed);
    setRace(createRace(textOf(nextSeed)));
    setElapsed(0);
    setMessage('');
  };

  // A link opened in a tab that already shows the game.
  const handleHash = useEffectEvent(() => {
    const ghostInLink = friendGhost();
    if (!ghostInLink) return;
    setFriend(ghostInLink);
    setStarted(false);
    prepare(ghostInLink.seed);
  });
  useEffect(() => {
    const listener = () => handleHash();
    window.addEventListener('hashchange', listener);
    return () => window.removeEventListener('hashchange', listener);
  }, []);

  const findGhost = (text) => {
    if (friend) return { name: "Friend's ghost", times: friend.times, wpm: wpmOf(friend) };
    if (rival === 'best' && best) return { name: 'Your best', times: best.times, wpm: wpmOf(best) };
    const pace = Number(rival) || Number(DEFAULT_PACE);
    return { name: `${pace} WPM ghost`, times: paceGhost(pace, text), wpm: pace };
  };

  const start = (nextSeed) => {
    prepare(nextSeed);
    setGhost(findGhost(textOf(nextSeed)));
    setStarted(true);
    // The input is back after the next paint.
    requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
    inputRef.current?.focus({ preventScroll: true });
    showGame(sectionRef.current);
  };

  const raceAlone = () => {
    window.history.replaceState(null, '', window.location.pathname);
    setFriend(null);
    setStarted(false);
    prepare(newRaceSeed());
  };

  const handleKeys = (keys) => {
    const next = keys.reduce((state, key) => pressRaceKey(state, key, performance.now()), race);
    if (next === race) return;
    setRace(next);
    if (loadSettings().sound) playKeySound(next.incorrect === race.incorrect);
    if (!next.finished) return;
    setElapsed(next.times.at(-1));
    const run = { seed, times: next.times };
    if (!best || wpmOf(run) > wpmOf(best)) {
      saveGame('race', run);
      setBest(run);
      if (!friend) setRival('best');
    }
  };

  const ms = finished ? race.times.at(-1) : elapsed;
  const wpm = finished ? raceWpm(race.text, ms) : 0;
  const ghostMs = ghost?.times.at(-1);
  const won = finished && ms <= ghostMs;
  const gap = finished ? (Math.abs(ms - ghostMs) / 1000).toFixed(1) : 0;
  const link = () => `${window.location.origin}${window.location.pathname}#race=${encodeRace({ seed, times: race.times })}`;
  const invitation = () => `I typed ${Math.round(wpm)} WPM in the TypeMaster Ghost Race. Can you beat my ghost? ${link()}`;

  const share = async () => setMessage(SHARE_MESSAGES[await shareText(invitation(), 'TypeMaster Ghost Race')]);

  const rivals = {
    ...(best && { best: `Your best: ${Math.round(wpmOf(best))} WPM` }),
    ...Object.fromEntries(PACES.map((pace) => [pace, `${pace} WPM`])),
  };

  return (
    <section ref={sectionRef} aria-label="Ghost race" className="scroll-mt-3">
      <div className={`mb-3 flex min-h-10 flex-wrap items-center gap-x-4 ${running ? 'opacity-30' : ''}`}>
        {friend ? (
          <>
            <p>A friend typed <strong className="text-accent">{Math.round(wpmOf(friend))} WPM</strong>. Same words, your turn.</p>
            <button type="button" onClick={raceAlone} disabled={running} className="min-h-10 text-sm text-muted underline underline-offset-4 hover:text-text">
              Race alone instead
            </button>
          </>
        ) : (
          <Select
            label="Race against"
            value={rival}
            options={rivals}
            disabled={running}
            onChange={(value) => {
              setRival(value);
              setStarted(false);
              prepare(newRaceSeed());
            }}
          />
        )}
      </div>

      <div className="grid gap-3">
        <Lane icon={Keyboard} name="You" progress={race.index / race.text.length} you />
        <Lane
          icon={Ghost}
          name={started ? ghost.name : 'Ghost'}
          progress={started && race.startedAt !== null ? ghostProgress(ghost.times, ms) : 0}
        />
      </div>

      {!started && (
        <div className="mt-6">
          <Button variant="primary" icon={Play} onClick={() => start(seed)}>Start race</Button>
        </div>
      )}
      {started && !finished && (
        <div
          className="relative mt-6"
          onMouseDown={(event) => {
            event.preventDefault(); // keeps the keyboard with the game
            inputRef.current.focus({ preventScroll: true });
          }}
        >
          <KeyInput
            ref={inputRef}
            label="Type the words to race"
            enabled
            onKeys={handleKeys}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
          />
          <p className={`race-text ${focused ? '' : 'opacity-30'}`}>
            <span className="text-correct">{race.text.slice(0, race.index)}</span>
            <span className="race-next">{race.text[race.index]}</span>
            {race.text.slice(race.index + 1)}
          </p>
          {!focused && <p className="absolute inset-0 grid place-items-center font-medium">Click here to type</p>}
          <p className="mt-3 text-sm text-muted">
            {race.startedAt === null ? 'The race starts on your first key.' : `Mistakes: ${race.incorrect}`}
          </p>
        </div>
      )}
      {finished && (
        <div className="mt-6">
          <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-bold outline-none">
            {won ? `You won by ${gap} seconds` : `The ghost won by ${gap} seconds`}
          </h2>
          <dl className="mt-3 flex flex-wrap gap-x-12 gap-y-3">
            {[['You', `${Math.round(wpm)} WPM`, 'text-accent'], [ghost.name, `${Math.round(ghost.wpm)} WPM`, ''], ['Accuracy', formatAccuracy(raceAccuracy(race)), '']].map(
              ([label, value, color]) => (
                <div key={label}>
                  <dt className="text-sm text-muted">{label}</dt>
                  <dd className={`font-mono text-4xl font-semibold tabular-nums ${color}`}>{value}</dd>
                </div>
              ),
            )}
          </dl>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button variant="primary" icon={RotateCcw} onClick={() => start(seed)}>Repeat same text</Button>
            {!friend && <Button icon={Shuffle} onClick={() => start(newRaceSeed())}>New text</Button>}
            <Button icon={Share2} onClick={share}>Challenge a friend</Button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(invitation())}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-md border border-line px-4 font-medium transition hover:border-muted"
            >
              <MessageCircle size={18} aria-hidden="true" /> Send on WhatsApp
            </a>
          </div>
          <p role="status" className="mt-3 min-h-6 text-sm text-muted">{message}</p>
        </div>
      )}
    </section>
  );
}
