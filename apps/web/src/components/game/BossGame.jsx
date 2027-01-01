import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Shield, Swords } from 'lucide-react';
import { pickBossWord } from '@typemaster/content';
import {
  BOSSES, BOSS_HEARTS, bossAccuracy, bossBonus, createBossFight, isBossFightOver, pressBossKey, stepBoss,
} from '@typemaster/engine';
import { formatAccuracy } from '../../utils/format.js';
import { loadGames, saveGame } from '../../utils/gameStorage.js';
import { playKeySound } from '../../utils/sound.js';
import { loadSettings } from '../../utils/storage.js';
import Button from '../Button.jsx';
import Select from '../Select.jsx';
import Monster from './Monster.jsx';
import { Hearts, KeyInput, Stat, showGame, useFrames } from './parts.jsx';

const DIFFICULTIES = { easy: 'Easy: slow strikes', normal: 'Normal', hard: 'Hard: quick strikes' };
const DANGER = 0.7;
const number = new Intl.NumberFormat();

function WordCard({ kind, word, typed, active, urgent }) {
  const Icon = kind === 'attack' ? Swords : Shield;
  return (
    <div className="boss-word" data-kind={kind} data-active={active || undefined} data-urgent={urgent || undefined}>
      <span className="flex items-center gap-1.5 text-sm text-muted">
        <Icon size={15} aria-hidden="true" /> {kind === 'attack' ? 'Attack' : 'Block'}
      </span>
      <span className="font-mono text-2xl font-semibold sm:text-3xl">
        <span className="text-correct">{word.slice(0, typed)}</span>
        {word.slice(typed)}
      </span>
    </div>
  );
}

const Bar = ({ value, className }) => (
  <div className="h-2.5 overflow-hidden rounded-full bg-line">
    <div className={`h-full rounded-full ${className}`} style={{ width: `${Math.min(1, value) * 100}%` }} />
  </div>
);

export default function BossGame() {
  const [saved, setSaved] = useState(() => loadGames().boss);
  const { difficulty, best } = saved;
  const [game, setGame] = useState(() => createBossFight(difficulty, pickBossWord));
  const [status, setStatus] = useState('ready'); // 'ready', 'playing' or 'paused'
  const [previousBest, setPreviousBest] = useState(0);
  const sectionRef = useRef(null);
  const inputRef = useRef(null);
  const headingRef = useRef(null);
  const over = isBossFightOver(game);
  const playing = status === 'playing' && !over;
  const boss = BOSSES[game.stage];

  useFrames(playing, (ms) => setGame((current) => stepBoss(current, ms)));

  // Focus the heading, not the button: a key still in flight must not start a new game.
  useEffect(() => {
    if (over) headingRef.current?.focus({ preventScroll: true });
  }, [over]);

  const save = (change) => setSaved(saveGame('boss', { ...saved, ...change }).boss);

  const changeDifficulty = (value) => {
    save({ difficulty: value });
    setGame(createBossFight(value, pickBossWord));
    setStatus('ready');
  };

  const play = () => {
    if (status !== 'paused' || over) {
      setPreviousBest(best[difficulty]);
      setGame(createBossFight(difficulty, pickBossWord));
    }
    setStatus('playing');
    inputRef.current.focus({ preventScroll: true });
    showGame(sectionRef.current);
  };

  const handleKeys = (keys) => {
    const next = keys.reduce((state, key) => pressBossKey(state, key, pickBossWord), game);
    if (next === game) return;
    setGame(next);
    if (loadSettings().sound) playKeySound(next.incorrect === game.incorrect);
    if (next.score > best[difficulty]) save({ best: { ...best, [difficulty]: next.score } });
  };

  return (
    <section ref={sectionRef} aria-label="Boss battle" className="scroll-mt-3">
      <div className={`mb-3 ${playing ? 'opacity-30 max-sm:hidden' : ''}`}>
        <Select label="Difficulty" value={difficulty} options={DIFFICULTIES} disabled={playing} onChange={changeDifficulty} />
      </div>
      <div className="flex items-end justify-between gap-4">
        <dl className="flex gap-x-4 sm:gap-x-12">
          <Stat label="Score"><span className="min-w-[5ch] text-accent">{number.format(game.score)}</span></Stat>
          <Stat label="Lives"><Hearts left={game.hearts} of={BOSS_HEARTS} /></Stat>
          <Stat label="Boss">{game.stage + 1}/{BOSSES.length}</Stat>
          <Stat label="Bonus">×{bossBonus(game.combo)}</Stat>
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
        className="game-field mt-3"
        onMouseDown={(event) => {
          if (!playing) return;
          event.preventDefault(); // keeps the keyboard with the game
          inputRef.current.focus({ preventScroll: true });
        }}
      >
        <KeyInput
          ref={inputRef}
          label="Type the attack word or the block word"
          enabled={playing}
          onKeys={handleKeys}
          onEscape={() => setStatus('paused')}
          onBlur={() => playing && setStatus('paused')}
        />
        <div className={`absolute inset-0 flex flex-col p-4 sm:p-6 ${playing ? '' : 'opacity-15'}`} aria-hidden={!playing}>
          <div className="mx-auto grid w-full max-w-md gap-1.5 text-sm">
            <p className="flex justify-between"><span className="font-semibold">{boss.name}</span><span className="text-muted tabular-nums">{game.hp} health</span></p>
            <Bar value={game.hp / boss.hp} className="bg-correct" />
            <Bar value={game.charge} className={game.charge > DANGER ? 'bg-wrong' : 'bg-accent'} />
            <p className={game.charge > DANGER ? 'font-semibold text-wrong' : 'text-muted'}>
              {game.charge > DANGER ? 'Block now!' : 'Charging a strike'}
            </p>
          </div>
          <div className="relative min-h-0 flex-1 py-2">
            <div key={`hit-${game.last?.kind === 'attack' ? game.last.id : 0}`} className={`h-full ${game.last ? 'boss-shake' : ''}`}>
              <Monster stage={game.stage} className="mx-auto h-full" />
            </div>
            {game.last && (
              <p key={game.last.id} className="boss-damage" data-kind={game.last.kind}>
                {game.last.kind === 'attack' ? `−${game.last.amount}` : 'Blocked'}
              </p>
            )}
          </div>
          <div className="mx-auto grid w-full max-w-lg grid-cols-2 gap-3">
            {['attack', 'block'].map((kind) => (
              <WordCard
                key={kind}
                kind={kind}
                word={game[kind]}
                typed={game.target === kind ? game.typed : 0}
                active={game.target === kind}
                urgent={kind === 'block' && game.charge > DANGER}
              />
            ))}
          </div>
        </div>
        {game.strikes > 0 && <div key={`strike-${game.strikes}`} className="balloon-hit" aria-hidden="true" />}
        {!playing && (
          <div className="absolute inset-0 grid place-items-center p-5 text-center">
            <div>
              {over && (
                <>
                  <h2 ref={headingRef} tabIndex={-1} className="text-lg font-semibold outline-none">
                    {game.won ? 'You beat every boss!' : `${boss.name} won this time`}
                  </h2>
                  <p className="mt-1 font-mono text-5xl font-semibold text-accent tabular-nums sm:text-6xl">{number.format(game.score)}</p>
                  <p className="mt-1 text-sm text-muted">
                    {game.score > previousBest ? 'New best score' : `Your best is ${number.format(best[difficulty])}`}
                  </p>
                  <p className="mt-3 text-sm">
                    {game.won ? BOSSES.length : game.stage} of {BOSSES.length} bosses beaten, {formatAccuracy(bossAccuracy(game))} accuracy
                  </p>
                </>
              )}
              {!over && status === 'paused' && <h2 className="text-lg font-semibold">Paused</h2>}
              {!over && status === 'ready' && (
                <p className="max-w-xs">
                  Type the attack word to hurt the boss. Type the block word before its bar is full.
                  {best[difficulty] > 0 && ` Your best is ${number.format(best[difficulty])}.`}
                </p>
              )}
              <Button variant="primary" icon={over ? RotateCcw : Play} className="mt-5" onClick={play}>
                {over ? 'Fight again' : status === 'paused' ? 'Continue' : 'Start the fight'}
              </Button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
