import { memo } from 'react';

function charClass(word, typed, index, status) {
  if (index < typed.length) return typed[index] === word[index] ? 'char-correct' : 'char-wrong';
  if (status === 'past') return 'char-missed';
  if (status === 'active' && index === typed.length) return 'char-current';
  return undefined;
}

/** One word plus its trailing space. Memoized: only the active word re-renders. */
function Word({ word, typed, status }) {
  const atGap = status === 'active' && typed.length >= word.length;
  const hasExtras = typed.length > word.length;
  return (
    <span className="word">
      {[...word].map((char, i) => (
        <span
          key={i}
          className={charClass(word, typed, i, status)}
          data-current={status === 'active' && i === typed.length ? '' : undefined}
        >
          {char}
        </span>
      ))}
      {/* Extra letters turn the gap red instead of widening the word. */}
      <span className={hasExtras ? 'gap-wrong' : undefined} data-current={atGap ? '' : undefined}>
        {' '}
      </span>
    </span>
  );
}

export default memo(Word);
