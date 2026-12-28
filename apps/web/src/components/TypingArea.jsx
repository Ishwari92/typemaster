import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { normalizeText, separatorKey } from '@typemaster/engine';
import Word from './Word.jsx';

// A leading character in the hidden input makes backspace detectable even when
// the current word is empty, on physical and on-screen keyboards alike.
const SENTINEL = ' ';
const BLOCKED_KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown', 'Enter', 'Delete'];

// What a dead key shows before its letter arrives, as in ´ then é.
const DEAD_KEY_MARK = /^[\u00b4`^~\u00a8\u02c6\u02dc]$/;
const hasAccent = (char) => char !== undefined && char.normalize('NFD').length > 1;

const toEnd = (input) => input.setSelectionRange(input.value.length, input.value.length);

export default function TypingArea({
  test, inputRef, active, caret, fontSize, onKeySound,
}) {
  const { words, separators, typed, status, typeChar, backspace, deleteWord } = test;
  const wordsRef = useRef(null);
  const [pending, setPending] = useState({ id: null, text: '' });
  const [position, setPosition] = useState({ x: 0, y: 0, line: 0 });
  const wordIndex = typed.length - 1;
  const current = typed.at(-1);
  const composing = pending.id === test.id ? pending.text : '';

  const measure = useCallback(() => {
    const target = wordsRef.current?.querySelector('[data-current]');
    if (!target) return;
    // The word box starts at the top of a line; the character's own box does
    // not. A long word can wrap inside its box, so count the lines down to it.
    const word = target.parentElement;
    const line = parseFloat(getComputedStyle(wordsRef.current).lineHeight);
    const row = Math.floor((target.offsetTop - word.offsetTop) / line);
    const next = { x: target.offsetLeft, y: word.offsetTop + row * line, line };
    setPosition((p) => (p.x === next.x && p.y === next.y && p.line === next.line ? p : next));
  }, []);

  useLayoutEffect(measure, [measure, words, typed, fontSize]);

  useEffect(() => {
    const observer = new ResizeObserver(measure);
    observer.observe(wordsRef.current);
    document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, [measure]);

  // Compare the input's new value with what is already typed. Unlike keydown,
  // this also works with mobile keyboards and autocorrect.
  const handleChange = (event) => {
    const value = normalizeText(event.target.value);
    setPending({ id: null, text: '' });
    if (!value.startsWith(SENTINEL)) {
      backspace();
      return;
    }
    const next = value.slice(SENTINEL.length);
    const word = words[wordIndex];

    // Hold a dead key's mark until its letter arrives, or it would be scored.
    const mark = next.slice(current.length);
    if (
      event.nativeEvent.isComposing &&
      next.startsWith(current) &&
      DEAD_KEY_MARK.test(mark) &&
      hasAccent(word[current.length])
    ) {
      setPending({ id: test.id, text: mark });
      return;
    }

    let shared = 0;
    while (shared < current.length && next[shared] === current[shared]) shared += 1;
    for (let i = shared; i < current.length; i += 1) backspace();
    const added = next.slice(shared);
    for (const char of added) typeChar(char);
    if (added) {
      const last = added.at(-1);
      const expected = word[shared + added.length - 1] ?? separatorKey(test, wordIndex);
      onKeySound(last === expected);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Backspace' && (event.ctrlKey || event.altKey || event.metaKey)) {
      event.preventDefault();
      deleteWord();
    } else if (event.key === 'Enter' && !event.repeat && separatorKey(test, wordIndex) === '\n') {
      event.preventDefault();
      typeChar('\n');
      if (current) onKeySound(current.length >= words[wordIndex].length);
    } else if (BLOCKED_KEYS.includes(event.key) || (event.repeat && event.key.length === 1)) {
      event.preventDefault(); // no caret moves, scrolling, or held-key floods
    }
  };

  // The words are random, so pages written at build time leave the space empty.
  const shown = import.meta.env.SSR ? [] : words;

  // Keep the active line second of the three visible ones.
  const scrollY = Math.max(0, position.y - position.line);

  return (
    <div
      className="relative"
      onMouseDown={(event) => {
        event.preventDefault();
        inputRef.current?.focus({ preventScroll: true });
      }}
    >
      <input
        ref={inputRef}
        type="text"
        value={SENTINEL + current + composing}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onSelect={(event) => toEnd(event.currentTarget)}
        onPaste={(event) => event.preventDefault()}
        onDrop={(event) => event.preventDefault()}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        aria-label="Type the words shown"
        aria-describedby="passage"
        className="pointer-events-none absolute inset-0 opacity-0"
        style={{ fontSize: 16 }}
      />
      <p id="passage" className="sr-only">{shown.join(' ')}</p>
      <div
        className={`typing-window ${separators?.some((s) => s[0] === '\n') ? 'typing-window-tall' : ''} cursor-text transition-opacity duration-200 ${active ? '' : 'opacity-25'}`}
        style={{ '--typing-size': `${fontSize}px` }}
        aria-hidden="true"
      >
        <div
          key={test.id}
          ref={wordsRef}
          className="typing-words"
          style={{ transform: `translateY(${-scrollY}px)` }}
        >
          <div
            className={`caret caret-${caret} ${status === 'idle' ? 'caret-idle' : ''}`}
            style={{ transform: `translate(${position.x}px, ${position.y}px)` }}
          />
          {shown.map((word, i) => {
            const wordStatus = i < wordIndex ? 'past' : i === wordIndex ? 'active' : 'future';
            const isLast = i === words.length - 1;
            return (
              <Word
                key={i}
                word={word}
                typed={typed[i] ?? ''}
                status={wordStatus}
                separator={isLast ? undefined : separators?.[i]}
              />
            );
          })}
        </div>
      </div>
      {!active && (
        <p className="pointer-events-none absolute inset-0 grid place-items-center font-medium">
          Click here or press any key to type
        </p>
      )}
    </div>
  );
}
