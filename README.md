# TypeMaster

A minimalist typing speed test built with React, Vite and Tailwind CSS. Results are kept in the browser's IndexedDB, settings in LocalStorage.

```
npm install
npm run dev      # development server
npm test         # unit tests for scoring, timing, word generation and storage
npm run lint     # code checks
npm run build    # production build in apps/web/dist/
npm run preview  # serve the production build
```

Requires Node 22.12 or newer.

## Layout

- `apps/web`: the React app.
- `packages/engine`: typing rules, scoring, word generation and keystroke analysis. It has no dependencies and doesn't touch the browser, so a server can reuse it. Lint and tests enforce this.
- `packages/content`: word lists, quotes and code snippets, and the choice of what to type for each mode. Quotes must be public domain, with author and work recorded; tests check that every item can be typed.
- `docs/PLATFORM_PLAN.md`: architecture and roadmap.

Run every command from the project root.

## Scoring

- **Correct**: characters that are right in the text as it stands. Deleting one removes its credit, so retyping can't inflate the score.
- **Incorrect**: every wrong keystroke, including ones you fix. Skipping the rest of a word with space counts as one.
- **Total** = correct + incorrect
- **WPM** = (correct / 5) / minutes, **raw WPM** = (total / 5) / minutes, **accuracy** = correct / total × 100
- **Consistency** = 100 × (1 − standard deviation / mean) of raw WPM per second, for tests of 5 full seconds or more

## Levels and badges

- **XP** = (correct / 5) × accuracy² × difficulty (Easy 0.8, Medium 1, Hard 1.25, Expert 1.5, code 1.25), up to 3,000 a day. Level n needs 100 × n^1.5 XP.
- Both are worked out from the saved history each time, so clearing the history resets them.
- Themes are listed in `apps/web/src/utils/themes.js`, with their colours in `index.css`.

## Offline use

The production build includes a service worker that saves the whole app on the first visit, so it opens and works without a connection. It isn't active in `npm run dev`. New versions download in the background and wait for the user to accept them. Installing needs HTTPS (or localhost): use Settings in Chrome and Edge, or Share > Add to Home Screen on an iPhone.

After changing the logo, run `node apps/web/scripts/make-icons.js`.

## Statistics

- Averages count every test equally. Days, weeks (from Monday) and months follow the device's time zone.
- A streak day needs a finished test of 15 seconds or more.
- Weak characters need 20 attempts and weak words 3, with at least 2 mistakes, across the latest 100 tests. Corrected mistakes count.
- Results from version 1 hold totals only, so they have no consistency or mistake detail.
