import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Word from './Word.jsx';

// A leading character in the hidden input makes backspace detectable even when
// the current word is empty, on physical and on-screen keyboards alike.
const SENTINEL = ' ';
const BLOCKED_KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown', 'Enter', 'Delete'];

const normalize = (text) => text.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\u00a0/g, ' ');

const toEnd = (input) => input.setSelectionRange(input.value.length, input.value.length);

export default function TypingArea({
  test, inputRef, active, caret, fontSize, onKeySound,
}) {
  const { words, typed, status, typeChar, backspace, deleteWord } = test;
  const wordsRef = useRef(null);
  const [position, setPosition] = useState({ x: 0, y: 0, line: 0 });
  const current = typed.at(-1);

  const measure = useCallback(() => {
    const target = wordsRef.current?.querySelector('[data-current]');
    if (!target) return;
    // The word box spans the full line height; the character's own box does not.
    const word = target.parentElement;
    const next = { x: target.offsetLeft, y: word.offsetTop, line: word.offsetHeight };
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
    const value = normalize(event.target.value);
    if (!value.startsWith(SENTINEL)) {
      backspace();
      return;
    }
    const next = value.slice(SENTINEL.length);
    let shared = 0;
    while (shared < current.length && next[shared] === current[shared]) shared += 1;
    for (let i = shared; i < current.length; i += 1) backspace();
    const added = next.slice(shared);
    for (const char of added) typeChar(char);
    if (added) {
      const word = words[typed.length - 1];
      const last = added.at(-1);
      const expected = word[shared + added.length - 1] ?? ' ';
      onKeySound(last === expected);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Backspace' && (event.ctrlKey || event.altKey || event.metaKey)) {
      event.preventDefault();
      deleteWord();
    } else if (BLOCKED_KEYS.includes(event.key) || (event.repeat && event.key.length === 1)) {
      event.preventDefault(); // no caret moves, scrolling, or held-key floods
    }
  };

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
        value={SENTINEL + current}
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
        className="absolute top-0 left-0 h-px w-px opacity-0"
        style={{ fontSize: 16 }}
      />
      <p id="passage" className="sr-only">{words.join(' ')}</p>
      <div
        className={`typing-window cursor-text transition-opacity duration-200 ${active ? '' : 'opacity-25'}`}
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
          {words.map((word, i) => {
            const index = typed.length - 1;
            const wordStatus = i < index ? 'past' : i === index ? 'active' : 'future';
            return <Word key={i} word={word} typed={typed[i] ?? ''} status={wordStatus} />;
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
