/*
 * Every page of the site. The router, menus, build, sitemap and search tags all
 * read this list. Pages with `index: false` hold only the visitor's own data, or
 * repeat another page, so search engines are asked to leave them out.
 *
 * `file` is the page's text in content/. `label` names it in links and
 * breadcrumbs, `summary` describes it there.
 */
const words = (amount, options) => ({ mode: 'words', amount, ...options });
const time = (amount, options) => ({ mode: 'time', amount, ...options });

export const PAGES = {
  '/': {
    name: 'home',
    label: 'Home',
    title: 'TypeMaster: Free Typing Test for Speed and Accuracy',
    description:
      'Take a free online typing test and watch your WPM and accuracy as you type. Timed tests, quotes and code, with your progress saved. No sign-up.',
  },
  '/test': {
    name: 'test',
    label: 'Typing Test',
    title: 'Typing Test | TypeMaster',
    description: 'Pick a time, a number of words, a quote, code or your own text, and start typing.',
    index: false,
  },
  '/leaderboard': {
    name: 'leaderboard',
    label: 'Leaderboard',
    title: 'Leaderboard | TypeMaster',
    description: 'Your fastest typing tests on this device.',
    index: false,
  },
  '/statistics': {
    name: 'statistics',
    label: 'Statistics',
    title: 'Your Statistics | TypeMaster',
    description: 'Your typing speed, accuracy and weak spots over time.',
    index: false,
  },
  '/level': {
    name: 'level',
    file: 'pages/level',
    label: 'Level',
    title: 'Your Level | TypeMaster',
    description: 'Your level, badges and themes.',
    index: false,
  },

  '/typing-speed-test': {
    name: 'landing',
    file: 'landing/typing-speed-test',
    label: 'Typing speed test',
    title: 'Typing Speed Test: Check Your WPM Free | TypeMaster',
    description:
      'Check your typing speed in 30 seconds. See net WPM, raw WPM, accuracy and consistency, and learn what each number tells you.',
    heading: 'Typing speed test',
    intro: 'Start typing the words below. The clock starts on your first key and stops after 30 seconds.',
    summary: 'A 30-second check, with every number in your result explained.',
    config: time(30),
    related: ['/one-minute-typing-test', '/typing-accuracy-test', '/learn/what-is-a-good-wpm-score', '/learn/how-to-calculate-words-per-minute'],
  },
  '/one-minute-typing-test': {
    name: 'landing',
    file: 'landing/one-minute-typing-test',
    label: '1 minute typing test',
    title: '1 Minute Typing Test: WPM and Accuracy | TypeMaster',
    description:
      'Take a free 1 minute typing test. One minute is long enough for a fair WPM score and short enough to repeat and compare.',
    heading: '1 minute typing test',
    intro: 'Sixty seconds of common English words. Your score appears the moment time runs out.',
    summary: 'The usual length for comparing scores.',
    config: time(60),
    related: ['/five-minute-typing-test', '/typing-speed-test', '/learn/how-to-calculate-words-per-minute', '/learn/how-to-practice-typing-daily'],
  },
  '/five-minute-typing-test': {
    name: 'landing',
    file: 'landing/five-minute-typing-test',
    label: '5 minute typing test',
    title: '5 Minute Typing Test: Sustained Speed | TypeMaster',
    description:
      'A free 5 minute typing test that measures the speed you can keep up, not just a sprint. See your WPM, accuracy and consistency.',
    heading: '5 minute typing test',
    intro: 'Five minutes of typing shows the pace you can hold. Settle in, then press the first key when you are ready.',
    summary: 'Measures the pace you can hold, not a sprint.',
    config: time(300),
    related: ['/one-minute-typing-test', '/typing-practice', '/learn/how-to-improve-typing-speed', '/learn/what-is-a-good-wpm-score'],
  },
  '/english-typing-test': {
    name: 'landing',
    file: 'landing/english-typing-test',
    label: 'English typing test',
    title: 'English Typing Test with Real Sentences | TypeMaster',
    description:
      'Practice English typing with sentences from classic books, complete with capitals and punctuation, or switch to common English words.',
    heading: 'English typing test',
    intro: 'Type a passage from a classic book, capitals and punctuation included. It ends when you finish the last word.',
    summary: 'Sentences from classic books, with capitals and punctuation.',
    config: { mode: 'quote', language: 'en', quoteLength: 'any' },
    presets: [
      { label: 'Quotes', config: { mode: 'quote', language: 'en', quoteLength: 'any' } },
      { label: 'Short quotes', config: { mode: 'quote', language: 'en', quoteLength: 'short' } },
      { label: 'Common words', config: time(60, { language: 'en' }) },
      { label: 'Harder words', config: time(60, { language: 'en', difficulty: 'hard' }) },
    ],
    related: ['/typing-practice', '/typing-accuracy-test', '/one-minute-typing-test', '/learn/how-to-improve-typing-accuracy'],
  },
  '/typing-practice': {
    name: 'landing',
    file: 'landing/typing-practice',
    label: 'Typing practice',
    title: 'Typing Practice: Free Online Exercises | TypeMaster',
    description:
      'Free online typing practice. Choose an exercise for rhythm, accuracy, punctuation or long words, then see which keys slow you down.',
    heading: 'Typing practice',
    intro: 'Choose an exercise, type it a few times, then move to the next one.',
    summary: 'Short exercises for rhythm, accuracy, punctuation and long words.',
    config: words(50, { difficulty: 'easy' }),
    presets: [
      { label: 'Rhythm', config: words(50, { difficulty: 'easy' }) },
      { label: 'Everyday words', config: words(100) },
      { label: 'Punctuation', config: words(50, { punctuation: true }) },
      { label: 'Numbers', config: words(50, { numbers: true }) },
      { label: 'Long words', config: words(50, { difficulty: 'hard' }) },
      { label: 'Full sentences', config: { mode: 'quote', quoteLength: 'long' } },
    ],
    related: ['/typing-test-for-beginners', '/typing-accuracy-test', '/learn/how-to-practice-typing-daily', '/learn/touch-typing-for-beginners'],
  },
  '/typing-accuracy-test': {
    name: 'landing',
    file: 'landing/typing-accuracy-test',
    label: 'Typing accuracy test',
    title: 'Typing Accuracy Test: Find Your Error Rate | TypeMaster',
    description:
      'A typing accuracy test with no countdown. Type 50 words with punctuation and see every wrong keystroke counted, even the ones you fixed.',
    heading: 'Typing accuracy test',
    intro: 'Fifty words with punctuation and no countdown. Go only as fast as you can without mistakes.',
    summary: 'No countdown, and every wrong key counts.',
    config: words(50, { punctuation: true }),
    related: ['/learn/how-to-improve-typing-accuracy', '/typing-practice', '/english-typing-test', '/typing-speed-test'],
  },
  '/coding-typing-test': {
    name: 'landing',
    file: 'landing/coding-typing-test',
    label: 'Coding typing test',
    title: 'Coding Typing Test: JavaScript, Python, SQL | TypeMaster',
    description:
      'Test your typing speed on real code. Type JavaScript, Python, Java or SQL snippets with brackets, symbols and line breaks.',
    heading: 'Coding typing test',
    intro: 'Type the snippet as shown and press Enter at the end of each line. Indentation is filled in for you.',
    summary: 'JavaScript, Python, Java and SQL snippets.',
    config: { mode: 'code', codeLanguage: 'javascript' },
    presets: [
      { label: 'JavaScript', config: { mode: 'code', codeLanguage: 'javascript' } },
      { label: 'Python', config: { mode: 'code', codeLanguage: 'python' } },
      { label: 'Java', config: { mode: 'code', codeLanguage: 'java' } },
      { label: 'SQL', config: { mode: 'code', codeLanguage: 'sql' } },
    ],
    related: ['/learn/best-typing-exercises-for-programmers', '/typing-accuracy-test', '/typing-practice', '/five-minute-typing-test'],
  },
  '/typing-test-for-beginners': {
    name: 'landing',
    file: 'landing/typing-test-for-beginners',
    label: 'Typing test for beginners',
    title: 'Typing Test for Beginners: Easy Words | TypeMaster',
    description:
      'A gentle typing test for beginners: short everyday words, lowercase only, and no countdown. Learn what to work on after your first try.',
    heading: 'Typing test for beginners',
    intro: 'Ten short words, all lowercase, with no countdown. Take as long as you need.',
    summary: 'Short words, all lowercase, no countdown.',
    config: words(10, { difficulty: 'easy' }),
    presets: [
      { label: '10 easy words', config: words(10, { difficulty: 'easy' }) },
      { label: '25 easy words', config: words(25, { difficulty: 'easy' }) },
      { label: '30 seconds', config: time(30, { difficulty: 'easy' }) },
    ],
    related: ['/typing-lessons', '/learn/touch-typing-for-beginners', '/typing-practice', '/one-minute-typing-test'],
  },

  '/daily-typing-challenge': {
    name: 'daily',
    file: 'daily/daily-typing-challenge',
    label: 'Daily Challenge',
    title: 'Daily Typing Challenge: One Text a Day | TypeMaster',
    description:
      'Type the text of the day, the same one for everyone. Your first run counts. Build a streak and share your score with friends. Free, no sign-up.',
    heading: 'Daily Challenge',
    summary: 'One text a day, the same for everyone. Keep your streak going.',
    related: ['/one-minute-typing-test', '/balloon-typing-game', '/typing-lessons', '/learn/how-to-practice-typing-daily'],
  },

  '/typing-lessons': {
    name: 'lessons',
    file: 'lessons/typing-lessons',
    label: 'Typing lessons',
    title: 'Free Typing Lessons: Learn Touch Typing | TypeMaster',
    description:
      'Learn touch typing step by step: 26 free lessons from the home row to numbers, with a keyboard that shows which finger to use. No sign-up.',
    heading: 'Typing lessons',
    summary: 'Learn every key step by step, with the right finger for each.',
    related: ['/learn/touch-typing-for-beginners', '/typing-test-for-beginners', '/balloon-typing-game', '/learn/how-to-practice-typing-daily'],
  },

  '/typing-games': {
    name: 'games',
    file: 'game/typing-games',
    label: 'Typing games',
    title: 'Free Typing Games: Learn to Type by Playing | TypeMaster',
    description:
      'Four free typing games: pop balloons, fight bosses with words, race a ghost and type from memory. Play in your browser, no sign-up.',
    heading: 'Typing games',
    summary: 'All four games, and which one to start with.',
    related: ['/daily-typing-challenge', '/typing-lessons'],
  },
  '/typing-boss-battle': {
    name: 'game',
    file: 'game/typing-boss-battle',
    label: 'Boss battle',
    title: 'Typing Boss Battle: Fight with Words | TypeMaster',
    description:
      'Fight five bosses by typing. Choose between an attack word and a block word before the next strike lands. A free typing game, no sign-up.',
    heading: 'Boss battle',
    summary: 'Type one word to attack, or another to block the strike.',
    related: ['/ghost-typing-race', '/typing-memory-game', '/balloon-typing-game', '/typing-practice'],
  },
  '/ghost-typing-race': {
    name: 'game',
    file: 'game/ghost-typing-race',
    label: 'Ghost race',
    title: 'Ghost Typing Race: Beat Your Best or a Friend | TypeMaster',
    description:
      'Race the ghost of your fastest run, or send a friend a link to race it on the same words. A free typing race, no sign-up.',
    heading: 'Ghost race',
    summary: 'Race your best run, or send a friend a link to race you.',
    related: ['/typing-boss-battle', '/typing-memory-game', '/balloon-typing-game', '/one-minute-typing-test'],
  },
  '/typing-memory-game': {
    name: 'game',
    file: 'game/typing-memory-game',
    label: 'Memory typing game',
    title: 'Typing Memory Game: Look, Then Type | TypeMaster',
    description:
      'A phrase appears for a moment, then you type it from memory. Each round adds a word. A free memory and typing game, no sign-up.',
    heading: 'Memory typing',
    summary: 'Type a phrase after it disappears. It grows every round.',
    related: ['/typing-boss-battle', '/ghost-typing-race', '/balloon-typing-game', '/english-typing-test'],
  },
  '/balloon-typing-game': {
    name: 'game',
    file: 'game/balloon-typing-game',
    label: 'Balloon typing game',
    title: 'Balloon Typing Game: Pop Letters | TypeMaster',
    description:
      'A free balloon typing game for learning the keys. Press the letter on each balloon to pop it before it reaches the top. No sign-up.',
    heading: 'Balloon typing game',
    summary: 'Pop rising balloons by pressing the letter on each one.',
    related: ['/typing-boss-battle', '/ghost-typing-race', '/typing-memory-game', '/learn/touch-typing-for-beginners'],
  },

  '/learn': {
    name: 'learn',
    label: 'Learn',
    title: 'Learn to Type Faster and More Accurately | TypeMaster',
    description:
      'Short, practical guides to typing: how WPM is worked out, what a good score looks like, touch typing, accuracy and daily practice.',
  },
  '/learn/touch-typing-for-beginners': {
    name: 'article',
    file: 'articles/touch-typing-for-beginners',
    label: 'Touch typing for beginners',
    title: 'Touch Typing for Beginners: Finger Guide | TypeMaster',
    description:
      'Learn touch typing from the home row up: which finger presses which key, how to sit, and what order to learn the keyboard in.',
    heading: 'Touch typing for beginners',
    summary: 'Which finger presses which key, and what to learn first.',
    published: '2026-12-27',
    updated: '2027-01-01',
    related: ['/typing-test-for-beginners', '/learn/how-to-practice-typing-daily', '/typing-practice'],
  },
  '/learn/how-to-practice-typing-daily': {
    name: 'article',
    file: 'articles/how-to-practice-typing-daily',
    label: 'How to practice typing daily',
    title: 'How to Practice Typing Daily in 10 Minutes | TypeMaster',
    description:
      'A 10 minute daily typing routine: warm up, work on one weakness, then take a single measured test. Plus how to keep the habit going.',
    heading: 'How to practice typing daily',
    summary: 'A 10 minute routine, and how to keep it going.',
    published: '2026-12-27',
    updated: '2027-01-01',
    related: ['/typing-practice', '/one-minute-typing-test', '/learn/how-to-improve-typing-speed'],
  },
  '/learn/how-to-improve-typing-accuracy': {
    name: 'article',
    file: 'articles/how-to-improve-typing-accuracy',
    label: 'How to improve typing accuracy',
    title: 'How to Improve Typing Accuracy | TypeMaster',
    description:
      'Most typing mistakes come from a few keys and a few habits. How to spot yours, slow down usefully and make accurate typing automatic.',
    heading: 'How to improve typing accuracy',
    summary: 'Spot the few habits behind most of your mistakes.',
    published: '2026-12-27',
    updated: '2027-01-01',
    related: ['/typing-accuracy-test', '/learn/touch-typing-for-beginners', '/learn/how-to-improve-typing-speed'],
  },
  '/learn/how-to-improve-typing-speed': {
    name: 'article',
    file: 'articles/how-to-improve-typing-speed',
    label: 'How to improve typing speed',
    title: 'How to Improve Typing Speed: A Practical Plan | TypeMaster',
    description:
      'Find out what is slowing you down, fix it, then build speed. A practical plan for typing faster without losing accuracy.',
    heading: 'How to improve typing speed',
    summary: 'Find what slows you down, fix it, then push the pace.',
    published: '2026-12-27',
    updated: '2027-01-01',
    related: ['/typing-practice', '/learn/how-to-improve-typing-accuracy', '/learn/how-to-practice-typing-daily'],
  },
  '/learn/how-to-calculate-words-per-minute': {
    name: 'article',
    file: 'articles/how-to-calculate-words-per-minute',
    label: 'How to calculate words per minute',
    title: 'How to Calculate Words Per Minute (WPM) | TypeMaster',
    description:
      'The WPM formula with worked examples: why a word is five characters, how net and raw WPM differ, and why sites give different scores.',
    heading: 'How to calculate words per minute',
    summary: 'The formula, with worked examples for net and raw WPM.',
    published: '2026-12-27',
    updated: '2027-01-01',
    related: ['/one-minute-typing-test', '/learn/what-is-a-good-wpm-score', '/typing-accuracy-test'],
  },
  '/learn/what-is-a-good-wpm-score': {
    name: 'article',
    file: 'articles/what-is-a-good-wpm-score',
    label: 'What is a good WPM score?',
    title: 'What Is a Good WPM Score? | TypeMaster',
    description:
      'What 30, 40, 60 and 80 WPM mean in practice: how long an email takes at each speed, and how to set a target that suits your work.',
    heading: 'What is a good WPM score?',
    summary: 'What each speed means for real work, and how to set a target.',
    published: '2026-12-27',
    updated: '2027-01-01',
    related: ['/typing-speed-test', '/learn/how-to-calculate-words-per-minute', '/learn/how-to-improve-typing-speed'],
  },
  '/learn/best-typing-exercises-for-programmers': {
    name: 'article',
    file: 'articles/best-typing-exercises-for-programmers',
    label: 'Best typing exercises for programmers',
    title: 'Best Typing Exercises for Programmers | TypeMaster',
    description:
      'Typing exercises for code: bracket pairs, operators, naming styles and full snippets, with drills you can paste in and practice now.',
    heading: 'Best typing exercises for programmers',
    summary: 'Drills for brackets, operators and naming styles.',
    published: '2026-12-27',
    updated: '2027-01-01',
    related: ['/coding-typing-test', '/typing-accuracy-test', '/learn/how-to-improve-typing-accuracy'],
  },

  '/privacy': {
    name: 'privacy',
    file: 'pages/privacy',
    label: 'Privacy',
    title: 'Privacy | TypeMaster',
    description: 'What TypeMaster stores on your device, what analytics collects if you agree to it, and how to change your mind.',
  },
};

export const NOT_FOUND = {
  name: 'notFound',
  label: 'Page not found',
  title: 'Page Not Found | TypeMaster',
  description: 'This page does not exist.',
  index: false,
};

const pathsOf = (name) => Object.keys(PAGES).filter((path) => PAGES[path].name === name);
export const LANDING_PATHS = [...pathsOf('daily'), ...pathsOf('lessons'), ...pathsOf('landing'), ...pathsOf('games'), ...pathsOf('game')];
export const GAME_PATHS = pathsOf('game');
export const ARTICLE_PATHS = pathsOf('article');
export const INDEXED_PATHS = Object.keys(PAGES).filter((path) => PAGES[path].index !== false);

/** "/learn/" and "/learn" are the same page. */
export const normalizePath = (path) => path.replace(/\/+$/, '') || '/';
export const pageAt = (path) => (Object.hasOwn(PAGES, path) ? PAGES[path] : NOT_FOUND);

/** The overview page a page belongs to. */
export const sectionOf = (path) => ({ article: '/learn', game: '/typing-games' })[pageAt(path).name];

/** The pages above this one, then itself. */
export function breadcrumbs(path) {
  const trail = ['/', sectionOf(path), path].filter(Boolean);
  return trail.map((step) => ({ path: step, label: PAGES[step].label }));
}
