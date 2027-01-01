import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import { Repeat, RotateCcw } from 'lucide-react';
import Button from '../components/Button.jsx';
import CustomTextDialog from '../components/CustomTextDialog.jsx';
import Results from '../components/Results.jsx';
import Source from '../components/Source.jsx';
import TimerSelector from '../components/TimerSelector.jsx';
import TypingArea from '../components/TypingArea.jsx';
import TypingStats from '../components/TypingStats.jsx';
import { focusFor } from '@typemaster/content';
import { progressFrom, testKind } from '@typemaster/engine';
import { useTypingTest } from '../hooks/useTypingTest.js';
import { loadCustomText, saveCustomText } from '../utils/storage.js';
import { playKeySound } from '../utils/sound.js';
import {
  trackConfigChange, trackTestCompleted, trackTestRestarted, trackTestStarted,
} from '../utils/analytics.js';

const Key = ({ children }) => (
  <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-xs text-text">{children}</kbd>
);

/** `paused` is true while the settings dialog covers the page; `embedded`, when the page has its own heading and introduction. */
export default function TypingTest({ embedded = false, config, onConfigChange, settings, history, weakSpots, onComplete, paused: covered }) {
  const [customText, setCustomText] = useState(loadCustomText);
  const [editing, setEditing] = useState(false);
  const paused = covered || editing;
  const test = useTypingTest(config, customText, weakSpots);
  const { id, source, status, result, details, live, restart, repeat } = test;
  const inputRef = useRef(null);
  const restartRef = useRef(null);
  const [active, setActive] = useState(true);
  const running = status === 'running';

  const focusInput = useCallback(() => inputRef.current?.focus({ preventScroll: true }), []);

  // Ready to type on load, after a restart, and once a dialog closes.
  useEffect(() => {
    if (!paused) focusInput();
  }, [id, paused, focusInput]);

  // The weak keys arrive a moment after the page, and change with each result.
  const focus = useMemo(() => focusFor(test.config.language, weakSpots), [test.config.language, weakSpots]);
  const refreshPractice = useEffectEvent(() => {
    if (test.config.mode !== 'weak' || status !== 'idle') return;
    const keysOf = ({ keys, words }) => [...keys.map(({ key }) => key), ...words].join(' ');
    if (keysOf(focus) !== keysOf(source)) restart();
  });
  useEffect(() => refreshPractice(), [focus]);

  // Opening a dialog mid-run abandons the run rather than letting time tick away.
  const abandonRun = useEffectEvent(() => running && restart());
  useEffect(() => {
    if (paused) abandonRun();
  }, [paused]);

  useEffect(() => {
    if (running) trackTestStarted(id, test.config);
  }, [running, id, test.config]);

  useEffect(() => {
    if (result && result.total > 0) trackTestCompleted(result);
  }, [result]);

  useEffect(() => {
    if (result && result.total > 0) onComplete({ ...result, completedAt: Date.now() }, details);
  }, [result, details, onComplete]);

  // Available once the finished test is part of the history, on the next render.
  const gained = useMemo(() => (result ? progressFrom(history, result.id) : null), [result, history]);

  const handleKeyDown = useEffectEvent((event) => {
    if (paused || status === 'finished' || !visibleRef.current) return;
    const focused = document.activeElement;
    const typing = focused === inputRef.current;

    if (event.key === 'Tab' && !event.shiftKey && (typing || focused === document.body)) {
      event.preventDefault();
      restartRef.current?.focus();
      return;
    }
    if (typing || event.ctrlKey || event.metaKey || event.altKey) return;
    const pressesControl = event.key === ' ' && focused?.matches('button, a');
    if ((event.key.length === 1 && !pressesControl) || event.key === 'Backspace') focusInput();
  });

  useEffect(() => {
    const listener = (event) => handleKeyDown(event);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  // On a page with more below the test, keys pressed while reading must not start it.
  const areaRef = useRef(null);
  const visibleRef = useRef(true);
  useEffect(() => {
    const area = areaRef.current;
    if (!area) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      visibleRef.current = entry.isIntersecting;
      if (!entry.isIntersecting && status === 'idle') inputRef.current?.blur();
    });
    observer.observe(area);
    return () => {
      observer.disconnect();
      visibleRef.current = true;
    };
  }, [status]);

  const startAgain = (begin) => {
    if (running) trackTestRestarted(id, test.config, 'running');
    if (result) trackTestRestarted(id, result.config, 'results');
    begin();
  };
  const restartByHand = () => startAgain(() => restart());
  const repeatByHand = () => startAgain(repeat);

  const changeConfig = (next) => {
    if (next.mode === 'custom' && !customText) {
      setEditing(true); // nothing to type yet
      return;
    }
    trackConfigChange(test.config, next);
    onConfigChange(next);
    restart(next, customText);
  };

  const applyText = (text) => {
    const next = { ...test.config, mode: 'custom' };
    setCustomText(text);
    saveCustomText(text);
    setEditing(false);
    trackConfigChange(test.config, next);
    onConfigChange(next);
    restart(next, text);
  };

  const canPractice = test.config.mode !== 'weak' && focus.keys.length > 0;
  const Heading = embedded ? 'h2' : 'h1';

  if (result) {
    const earlier = history.filter((r) => r.id !== result.id);
    const beats = (others) => others.length > 0 && others.every((r) => result.wpm > r.wpm);
    const sameKind = earlier.filter((r) => testKind(r.config) === testKind(result.config));
    const best = beats(earlier) ? 'overall' : beats(sameKind) ? 'kind' : null;
    return (
      <Results
        result={result}
        source={source}
        details={details}
        best={best}
        gained={gained}
        weakKeys={canPractice ? focus.keys : null}
        onPractice={() => changeConfig({ ...test.config, mode: 'weak' })}
        onRestart={restartByHand}
        onRepeat={repeatByHand}
        heading={Heading}
      />
    );
  }

  const options = (
    <div className={`transition-opacity duration-300 focus-within:opacity-100 hover:opacity-100 ${running ? 'opacity-30 max-sm:hidden' : ''}`}>
      <TimerSelector config={test.config} focus={source?.id === 'weak' ? source : null} onChange={changeConfig} onEditText={() => setEditing(true)} />
    </div>
  );

  return (
    <section className="flex flex-col gap-8 sm:my-auto sm:gap-10">
      {!embedded && <h1 className="sr-only">Typing test</h1>}
      {!embedded && options}
      <TypingStats live={live} showWpm={settings.showWpm} showAccuracy={settings.showAccuracy} />
      <div
        ref={areaRef}
        className="flex flex-col gap-8"
        onFocus={() => setActive(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setActive(false);
        }}
      >
        <TypingArea
          test={test}
          inputRef={inputRef}
          active={active || paused}
          caret={settings.caret}
          fontSize={settings.fontSize}
          onKeySound={(correct) => settings.sound && playKeySound(correct)}
        />
        <Source source={source} />
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Button ref={restartRef} icon={RotateCcw} onClick={restartByHand}>Restart</Button>
          {running && <Button icon={Repeat} onClick={repeatByHand}>Repeat same text</Button>}
          <p className="hidden text-sm text-muted sm:block">
            <Key>Tab</Key> then <Key>Enter</Key> to restart
          </p>
        </div>
      </div>
      {embedded && options}
      <CustomTextDialog
        open={editing}
        initialText={customText}
        onSubmit={applyText}
        onClose={() => setEditing(false)}
      />
    </section>
  );
}
