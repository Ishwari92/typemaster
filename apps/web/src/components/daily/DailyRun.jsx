import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { mistakeGrid } from '@typemaster/engine';
import { useTypingTest } from '../../hooks/useTypingTest.js';
import { trackTestCompleted, trackTestStarted } from '../../utils/analytics.js';
import { playKeySound } from '../../utils/sound.js';
import { DEFAULT_CONFIG } from '../../utils/storage.js';
import TypingArea from '../TypingArea.jsx';
import TypingStats from '../TypingStats.jsx';

const CONFIG = { ...DEFAULT_CONFIG, mode: 'daily' };

/** Types one text once, and hands over the result. */
export default function DailyRun({ text, settings, autoFocus, onFinish }) {
  const test = useTypingTest(CONFIG, text);
  const { id, status, result, details, live } = test;
  const [active, setActive] = useState(false);
  const inputRef = useRef(null);
  const areaRef = useRef(null);

  useEffect(() => {
    if (autoFocus) inputRef.current.focus({ preventScroll: true });
  }, [autoFocus]);

  useEffect(() => {
    if (status === 'running') trackTestStarted(id, CONFIG);
  }, [status, id]);

  const finish = useEffectEvent(() => {
    trackTestCompleted(result);
    onFinish({ result, details, grid: mistakeGrid(test) });
  });
  useEffect(() => {
    if (result) finish();
  }, [result]);

  // Any key starts typing, as long as the text can be seen and nothing else has the focus.
  const handleKeyDown = useEffectEvent((event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.key.length !== 1) return;
    if (document.activeElement !== document.body) return;
    const { top, bottom } = areaRef.current.getBoundingClientRect();
    if (bottom > 0 && top < window.innerHeight) inputRef.current.focus({ preventScroll: true });
  });
  useEffect(() => {
    const listener = (event) => handleKeyDown(event);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  return (
    <div className="flex flex-col gap-8">
      <TypingStats live={live} showWpm={settings.showWpm} showAccuracy={settings.showAccuracy} />
      <div ref={areaRef} onFocus={() => setActive(true)} onBlur={() => setActive(false)}>
        <TypingArea
          test={test}
          inputRef={inputRef}
          active={active}
          caret={settings.caret}
          fontSize={settings.fontSize}
          onKeySound={(correct) => settings.sound && playKeySound(correct)}
        />
      </div>
    </div>
  );
}
