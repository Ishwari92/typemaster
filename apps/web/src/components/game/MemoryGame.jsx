import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Play, RotateCcw } from 'lucide-react';
import { memoryPhrase } from '@typemaster/content';
import { MEMORY_LIVES, answerMemory, checkMemory, createMemoryGame, isMemoryGameOver, memoryRound } from '@typemaster/engine';
import { loadGames, saveGame } from '../../utils/gameStorage.js';
import Button from '../Button.jsx';
import { Hearts, Stat, showGame } from './parts.jsx';

const count = (n) => `${n} ${n === 1 ? 'word' : 'words'}`;

export default function MemoryGame() {
  const [best, setBest] = useState(() => loadGames().memory);
  const [game, setGame] = useState(createMemoryGame);
  const [phase, setPhase] = useState('ready'); // 'ready', 'look', 'type', 'checked' or 'over'
  const [phrase, setPhrase] = useState('');
  const [typed, setTyped] = useState('');
  const [answer, setAnswer] = useState(null);
  const sectionRef = useRef(null);
  const inputRef = useRef(null);
  const headingRef = useRef(null);
  const { words, showMs } = memoryRound(game.round);

  useEffect(() => {
    if (phase !== 'look') return undefined;
    const timer = setTimeout(() => setPhase('type'), showMs);
    return () => clearTimeout(timer);
  }, [phase, showMs]);

  useEffect(() => {
    if (phase === 'over') headingRef.current?.focus({ preventScroll: true });
  }, [phase]);

  const look = (next) => {
    setGame(next);
    setPhrase(memoryPhrase(memoryRound(next.round).words));
    setTyped('');
    setAnswer(null);
    setPhase('look');
    // Already now, because phones only open their keyboard on a tap.
    inputRef.current.focus({ preventScroll: true });
  };

  const start = () => {
    look(createMemoryGame());
    showGame(sectionRef.current);
  };

  const check = () => {
    const result = checkMemory(phrase, typed);
    const next = answerMemory(game, result.passed);
    setAnswer({ ...result, next });
    setPhase('checked');
    if (next.longest > best) {
      saveGame('memory', next.longest);
      setBest(next.longest);
    }
  };

  const submit = (event) => {
    event.preventDefault();
    if (phase === 'type' && typed.trim()) check();
    else if (phase === 'checked') {
      if (!isMemoryGameOver(answer.next)) look(answer.next);
      else {
        setGame(answer.next);
        setPhase('over');
      }
    }
  };

  const shown = answer?.next ?? game;
  const idle = phase === 'ready' || phase === 'over';
  return (
    <section ref={sectionRef} aria-label="Memory typing game" className="scroll-mt-3">
      <dl className="flex gap-x-6 sm:gap-x-12">
        <Stat label="Words">{words}</Stat>
        <Stat label="Lives"><Hearts left={shown.lives} of={MEMORY_LIVES} /></Stat>
        <Stat label="Best"><span className="text-accent">{best > 0 ? count(best) : '–'}</span></Stat>
      </dl>
      <form onSubmit={submit} className="game-field memory-field mt-3">
        {/* Only see-through, because a hidden input can't take the focus at the start. */}
        <div className={`flex h-full flex-col items-center justify-center gap-5 p-5 text-center ${idle ? 'opacity-0' : ''}`} aria-hidden={idle}>
          <div className="flex min-h-28 items-center">
            {phase === 'look' && <p className="memory-phrase">{phrase}</p>}
            {phase === 'type' && <p className="text-lg text-muted">Now type it from memory</p>}
            {phase === 'checked' && (
              <div role="status">
                <p className={`mb-2 font-semibold ${answer.passed ? 'text-correct' : 'text-wrong'}`}>
                  {answer.passed ? `Right! ${count(words)} remembered.` : 'Not quite. This was the phrase:'}
                </p>
                <p className="memory-phrase">
                  {answer.words.map(({ word, correct }, i) => (
                    <span key={i} className={correct ? 'text-correct' : 'text-wrong underline underline-offset-4'}>{word} </span>
                  ))}
                </p>
              </div>
            )}
          </div>
          {phase === 'look' && <div key={phrase} className="memory-timer" style={{ '--time': `${showMs}ms` }} aria-hidden="true" />}
          <input
            ref={inputRef}
            type="text"
            value={typed}
            onChange={(event) => phase === 'type' && setTyped(event.target.value)}
            onPaste={(event) => event.preventDefault()}
            tabIndex={idle ? -1 : 0}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-label="The phrase from memory"
            placeholder={phase === 'look' ? 'Look first…' : ''}
            className="w-full max-w-xl rounded-md border border-line bg-raised px-4 py-3 text-center font-mono text-lg outline-none focus:border-accent"
          />
          <Button type="submit" tabIndex={idle ? -1 : 0} variant="primary" icon={phase === 'checked' ? ArrowRight : Check} disabled={phase === 'look'} className="disabled:opacity-40">
            {phase !== 'checked' ? 'Check' : isMemoryGameOver(answer.next) ? 'See result' : answer.passed ? 'Next phrase' : 'Try another'}
          </Button>
        </div>
        {idle && (
          <div className="absolute inset-0 grid place-items-center p-5 text-center">
            <div>
              {phase === 'over' ? (
                <>
                  <h2 ref={headingRef} tabIndex={-1} className="text-lg font-semibold outline-none">You remembered</h2>
                  <p className="mt-1 text-5xl font-semibold text-accent">{count(game.longest)}</p>
                  <p className="mt-2 text-sm text-muted">{game.longest >= best && best > 0 ? 'That is your best.' : best > 0 && `Your best is ${count(best)}.`}</p>
                </>
              ) : (
                <p className="max-w-xs text-muted">A phrase appears for a moment. When it is gone, type it. Each round is one word longer.</p>
              )}
              <Button variant="primary" icon={phase === 'over' ? RotateCcw : Play} className="mt-5" onClick={start}>
                {phase === 'over' ? 'Play again' : 'Start game'}
              </Button>
            </div>
          </div>
        )}
      </form>
    </section>
  );
}
