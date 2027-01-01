import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, List, RotateCcw } from 'lucide-react';
import { lessonFingers, lessonLines } from '@typemaster/content';
import { LESSON_PASS, createLesson, expectedChar, pressLessonKey, strokeFor, summarizeLesson } from '@typemaster/engine';
import { formatAccuracy, keyName } from '../../utils/format.js';
import { playKeySound } from '../../utils/sound.js';
import { loadSettings } from '../../utils/storage.js';
import Button from '../Button.jsx';
import Keyboard, { describeStroke } from './Keyboard.jsx';

// The hidden input always holds this, so each key shows up as a change on phones too.
const SENTINEL = '\u200b';
// Phones may turn straight quotes into curly ones.
const plain = (text) => text.replaceAll(SENTINEL, '').replace(/[‘’]/g, "'").replace(/[“”]/g, '"');

function Line({ text, state }) {
  return (
    <p className="lesson-line" data-state={state.now}>
      {state.now !== 'current' ? text : (
        <>
          <span className="char-correct">{text.slice(0, state.index)}</span>
          <span className="lesson-char" data-wrong={state.wrong !== null || undefined}>{text[state.index]}</span>
          {text.slice(state.index + 1)}
        </>
      )}
    </p>
  );
}

function Summary({ summary, lesson, next, headingRef, onRepeat, onNext, onClose }) {
  const { accuracy, wpm, passed, missedKeys } = summary;
  const course = passed && !next;
  return (
    <section className="mt-8">
      <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-bold outline-none">
        {passed ? `Lesson ${lesson.number} passed` : 'Nearly there'}
      </h2>
      <p className="mt-2 max-w-prose text-muted">
        {course && 'That was the last lesson. You have practiced every key, and daily tests will build your speed.'}
        {passed && next && `Next: ${next.title}.`}
        {!passed && `You need ${LESSON_PASS}% accuracy to pass. Go slower: speed comes by itself once the keys are right.`}
      </p>
      <dl className="mt-6 flex flex-wrap gap-x-12 gap-y-4">
        <div>
          <dt className="text-sm text-muted">Accuracy</dt>
          <dd className="font-mono text-4xl font-semibold text-accent tabular-nums">{formatAccuracy(accuracy)}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">WPM</dt>
          <dd className="font-mono text-4xl font-semibold tabular-nums">{Math.round(wpm)}</dd>
        </div>
        {missedKeys.length > 0 && (
          <div>
            <dt className="text-sm text-muted">Keys you missed</dt>
            <dd className="font-mono text-4xl font-semibold">{missedKeys.slice(0, 5).map(keyName).join(' ')}</dd>
          </div>
        )}
      </dl>
      <div className="mt-8 flex flex-wrap gap-3">
        {passed && next && <Button variant="primary" icon={ArrowRight} onClick={onNext}>Next lesson</Button>}
        <Button variant={passed ? 'secondary' : 'primary'} icon={RotateCcw} onClick={onRepeat}>Repeat lesson</Button>
        {!passed && next && <Button icon={ArrowRight} onClick={onNext}>Skip to next lesson</Button>}
        <Button icon={List} onClick={onClose}>All lessons</Button>
      </div>
      {course && <p className="mt-6"><a href="/one-minute-typing-test" className="text-accent underline underline-offset-4">Take a 1 minute typing test</a></p>}
    </section>
  );
}

function Step({ lesson, label, icon: Icon, onOpen }) {
  return (
    <button
      type="button"
      disabled={!lesson}
      onClick={() => onOpen(lesson)}
      aria-label={lesson ? `${label}: ${lesson.title}` : label}
      title={lesson ? `${label}: ${lesson.title}` : label}
      className="grid size-11 place-items-center rounded-md border border-line transition hover:enabled:border-muted disabled:opacity-30"
    >
      <Icon size={20} aria-hidden="true" />
    </button>
  );
}

/** One lesson, from its first key to its result. */
export default function Lesson({ lesson, previous, next, onFinish, onOpen, onClose }) {
  const [state, setState] = useState(() => createLesson(lessonLines(lesson)));
  const [focused, setFocused] = useState(false);
  const inputRef = useRef(null);
  const headingRef = useRef(null);
  const { finished } = state;
  const total = state.lines.reduce((sum, { length }) => sum + length, 0);
  const typed = state.lines.slice(0, state.line).reduce((sum, { length }) => sum + length, 0) + state.index;
  const stroke = finished ? null : strokeFor(expectedChar(state));

  useEffect(() => {
    window.scrollTo(0, 0);
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  // Focus the heading, not a button: a key still in flight must not press it.
  useEffect(() => {
    if (finished) headingRef.current?.focus({ preventScroll: true });
  }, [finished]);

  const handleChange = (event) => {
    let after = state;
    for (const char of plain(event.target.value)) {
      after = pressLessonKey(after, char, performance.now());
      if (loadSettings().sound) playKeySound(after.wrong === null);
    }
    if (after === state) return;
    setState(after);
    if (after.finished) onFinish(summarizeLesson(after));
  };

  const repeat = () => {
    setState(createLesson(lessonLines(lesson)));
    // The input is back after the next paint.
    requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
  };

  const lineState = (i) => {
    if (i < state.line) return { now: 'done' };
    return i > state.line ? { now: 'later' } : { now: 'current', index: state.index, wrong: state.wrong };
  };

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 sm:-mt-6">
        <div>
          <p className="text-sm text-muted">Lesson {lesson.number}, {lesson.unit}</p>
          <h1 className="text-3xl font-bold tracking-tight">{lesson.title}</h1>
        </div>
        {!finished && (
          <nav aria-label="Lessons" className="flex gap-2">
            <Step lesson={previous} label="Previous lesson" icon={ChevronLeft} onOpen={onOpen} />
            <Button icon={List} onClick={onClose}>All lessons</Button>
            <Step lesson={next} label="Next lesson" icon={ChevronRight} onOpen={onOpen} />
          </nav>
        )}
      </div>
      {finished ? (
        <Summary
          summary={summarizeLesson(state)}
          lesson={lesson}
          next={next}
          headingRef={headingRef}
          onRepeat={repeat}
          onNext={() => onOpen(next)}
          onClose={onClose}
        />
      ) : (
        <>
          <p className="mt-2 max-w-prose text-muted">{lesson.tip}</p>
          {lesson.keys.length > 0 && lesson.keys.length <= 4 && (
            <ul className="mt-2 flex flex-wrap gap-x-6 text-sm text-muted">
              {lessonFingers(lesson).map((item) => (
                <li key={item.key + item.finger}>
                  <kbd className="font-mono text-base font-semibold text-text">{item.char.toUpperCase()}</kbd> {describeStroke(item).toLowerCase()}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-2 hidden text-sm text-muted pointer-coarse:block">These lessons are made for a full keyboard, not a phone's.</p>
          <div className="mt-3 flex items-center gap-3 text-sm text-muted">
            <div role="progressbar" aria-label="Progress in this lesson" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((typed / total) * 100)} className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
              <div className="h-full rounded-full bg-accent" style={{ width: `${(typed / total) * 100}%` }} />
            </div>
            <span className="tabular-nums">Line {state.line + 1} of {state.lines.length}</span>
          </div>
          <div
            className="relative mt-3"
            onMouseDown={(event) => {
              event.preventDefault(); // keeps the keyboard with the lesson
              inputRef.current.focus({ preventScroll: true });
            }}
          >
            <input
              ref={inputRef}
              type="text"
              value={SENTINEL}
              onChange={handleChange}
              onKeyDown={(event) => event.repeat && event.preventDefault()}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onPaste={(event) => event.preventDefault()}
              onDrop={(event) => event.preventDefault()}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              aria-label="Type the lesson"
              aria-describedby="lesson-text"
              className="pointer-events-none absolute inset-0 opacity-0"
              style={{ fontSize: 16 }}
            />
            <div id="lesson-text" className={focused ? '' : 'opacity-30'}>
              {state.lines.map((text, i) => <Line key={i} text={text} state={lineState(i)} />)}
            </div>
            {!focused && <p className="absolute inset-0 grid place-items-center font-medium">Click here to type</p>}
          </div>
          <p className={`mt-3 mb-2 text-center ${state.wrong === null ? 'text-muted' : 'text-wrong'}`}>
            <span className="font-mono font-semibold text-text">{keyName(expectedChar(state))}</span>{' '}
            {describeStroke(stroke)}
          </p>
          <Keyboard stroke={stroke} known={lesson.known} />
        </>
      )}
    </>
  );
}
