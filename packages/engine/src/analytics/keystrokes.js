import {
  BACKSPACE, DELETE_WORD, createTest, separatorKey, typingReducer,
} from '../core/typingEngine.js';

/** Longer gaps count as a pause, not as time spent finding a key. */
const MAX_GAP_MS = 2000;
const CHARS_PER_WORD = 5;

const toAction = (input, now) => {
  if (input === BACKSPACE) return { type: 'backspace', now };
  if (input === DELETE_WORD) return { type: 'deleteWord', now };
  return { type: 'char', char: input, now };
};

/** Rebuilds a test from its words and log. `onStep` sees the state before each input. */
export function replayTest({ config, words, separators, log }, onStep) {
  return log.reduce((state, [ms, input]) => {
    onStep?.(state, ms, input);
    return typingReducer(state, toAction(input, ms));
  }, createTest(config, words, { separators }));
}

function add(stats, key, wrong, ms) {
  const entry = (stats[key] ??= [0, 0, 0]);
  entry[0] += 1;
  if (wrong) entry[1] += 1;
  entry[2] += ms;
}

/** Raw WPM for each full second of the test. */
function sampleWpm(log, durationMs) {
  const samples = new Array(Math.floor(durationMs / 1000)).fill(0);
  for (const [ms, input] of log) {
    const second = Math.floor(ms / 1000);
    if (input !== BACKSPACE && input !== DELETE_WORD && second < samples.length) {
      samples[second] += 60 / CHARS_PER_WORD;
    }
  }
  return samples;
}

/**
 * Condenses a finished test into the figures the analytics need.
 *
 * chars: { expected character: [attempts, errors, ms] }. An extra letter at the
 *        end of a word counts against the space or line break expected there.
 * mistakes: { expected character: { typed character: count } }.
 * words: { word: [attempts, errors, ms] }. An error is a word with at least one
 *        wrong key, even if corrected. A word cut off by the timer is left out.
 */
export function analyzeTest({ config, words, separators, log, startedAt, finishedAt }) {
  // No prototype, so a word such as "constructor" can be a key.
  const chars = Object.create(null);
  const mistakes = {};
  const visited = new Map();
  let previousMs = 0;

  const final = replayTest({ config, words, separators, log }, (state, ms, input) => {
    const index = state.typed.length - 1;
    const gap = Math.min(ms - previousMs, MAX_GAP_MS);
    previousMs = ms;

    const visit = visited.get(index) ?? { wrong: false, ms: 0 };
    visited.set(index, visit);
    visit.ms += gap;
    if (input === BACKSPACE || input === DELETE_WORD) return;

    const expected = words[index][state.typed[index].length] ?? separatorKey(state, index);
    const wrong = input !== expected;
    add(chars, expected, wrong, gap);
    if (wrong) {
      visit.wrong = true;
      const typed = (mistakes[expected] ??= {});
      typed[input] = (typed[input] ?? 0) + 1;
    }
  });

  const wordStats = Object.create(null);
  const lastIndex = final.typed.length - 1;
  for (const [index, visit] of visited) {
    const completed = index < lastIndex || (index === lastIndex && final.status === 'finished');
    if (completed) add(wordStats, words[index], visit.wrong, visit.ms);
  }

  return {
    chars: { ...chars },
    mistakes,
    words: { ...wordStats },
    samples: sampleWpm(log, finishedAt - startedAt),
  };
}
