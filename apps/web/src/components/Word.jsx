import { memo } from 'react';

function charClass(word, typed, index, status) {
  if (index < typed.length) return typed[index] === word[index] ? 'char-correct' : 'char-wrong';
  if (status === 'past') return 'char-missed';
  if (status === 'active' && index === typed.length) return 'char-current';
  return undefined;
}

/**
 * One word plus the space or line break after it. Memoized: only the active
 * word re-renders.
 */
function Word({ word, typed, status, separator = ' ' }) {
  const endsLine = separator[0] === '\n';
  const atGap = status === 'active' && typed.length >= word.length;
  const hasExtras = typed.length > word.length;
  const text = (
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
      <span
        className={[hasExtras && 'gap-wrong', endsLine && 'line-end'].filter(Boolean).join(' ') || undefined}
        data-current={atGap ? '' : undefined}
      >
        {endsLine ? '↵' : ' '}
      </span>
    </span>
  );
  if (!endsLine) return text;
  return (
    <>
      {text}
      <br />
      {separator[1] === '\n' && <br />}
      <span className="indent">{separator.replaceAll('\n', '')}</span>
    </>
  );
}

export default memo(Word);
