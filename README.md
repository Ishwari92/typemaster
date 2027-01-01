# TypeMaster

A minimalist typing speed test that runs in the browser, with no account needed. Built with React, Vite and Tailwind CSS.

- Timed tests from 15 seconds to 5 minutes, fixed word counts, book quotes, code and your own text
- English, Spanish, French and German, at four levels of difficulty
- WPM, raw WPM, accuracy and consistency, with trends, personal bests and your most-missed keys
- Weak-key practice, made of words with the keys you miss most
- Levels, badges and unlockable themes
- Typing games: a boss battle, a ghost race with links for friends, a memory game and balloons
- A daily challenge: one text a day, the same for everyone, with a streak and a result to share
- A touch typing course of 26 lessons, with a keyboard that shows the next key and finger
- A balloon game for learning the letters
- Works offline and can be installed as an app
- Guides and tests for specific goals, readable by search engines without JavaScript

Results and settings stay in the visitor's browser (IndexedDB and LocalStorage).

## Getting started

Requires Node 22.12 or newer.

```
npm install
npm run dev
```

Then open the address it prints. Other commands, all run from the project root:

| Command | What it does |
| --- | --- |
| `npm test` | Unit tests |
| `npm run lint` | Code checks |
| `npm run build` | Production build in `apps/web/dist/` |
| `npm run preview` | Serves the production build locally |

## Configuration

Everything works without configuration. To try the optional settings locally, copy `.env.example` to `.env`. They are public values that end up in the site, never secrets.

| Variable | Purpose |
| --- | --- |
| `SITE_URL` | Address used for canonical links and the sitemap. Not needed on Netlify. |
| `VITE_GA_MEASUREMENT_ID` | Turns on Google Analytics 4, after visitors agree |
| `GOOGLE_SITE_VERIFICATION` | Search Console verification tag |

## Publishing

Pushing to `main` publishes through Netlify once it is connected. [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) covers GitHub, Netlify, a custom domain, Google Analytics and Search Console.

## Layout

- `apps/web`: the React app.
- `packages/engine`: typing rules, scoring, word generation and keystroke analysis. It has no dependencies and doesn't touch the browser, so a server can reuse it. Lint and tests enforce this.
- `packages/content`: word lists, quotes and code snippets, and the choice of what to type for each mode. Quotes must be public domain, with author and work recorded; tests check that every item can be typed.
- `docs/PLATFORM_PLAN.md`: architecture and roadmap.

## Pages

`apps/web/src/site/pages.js` lists every page with its address, title and description. The router, menus, sitemap and search tags are made from it. To add an article:

1. Add an entry under `/learn/` there, with today's date as `published`.
2. Write its text in `apps/web/src/content/articles/`, using the same name as the address.

When you change an article in a meaningful way, set `updated`. The build (`apps/web/scripts/build.js`) writes each page as its own HTML file. Tests check that titles are unique and links work.

## Analytics

`apps/web/src/utils/analytics.js` is the only place that talks to Google Analytics. Nothing loads until the visitor accepts. Don't send typed text or anything personal, and don't send page views: Google's tag counts them itself.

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

## Games and pictures

The rules of each game are in `packages/engine/src/game/`, the words in `packages/content/src/games.js`, the screens in `apps/web/src/components/game/`. A ghost race link holds the number its words were picked with and the time of each word, so changing `RACE_WORD_LIST` changes the words behind links already shared.

The pictures in `apps/web/src/images/` are screenshots of the app, 760 pixels wide at 1.5 times the resolution. Retake them when the screens they show change. They aren't part of the offline copy.

## Daily challenge

The texts are in `packages/content/src/daily.js`, the rules in `packages/engine/src/daily/`, the page in `apps/web/src/components/daily/`. Day 1 is 1 January 2027, and days change at midnight in the player's own time zone. Every weekday has a theme with its own list of texts. Adding to a list can change which text is today's, so add to the end and release it on another weekday. The first finished run of a day counts, goes into the statistics and sets the streak. Scores stay in the player's browser.

## Typing lessons

The course is in `packages/content/src/course.js`: each lesson adds a few keys, and its text is made only of keys taught so far. The rules are in `packages/engine/src/lessons/`, the page in `apps/web/src/components/lessons/`. A lesson waits for the right key and is passed with 90% accuracy. The best result of each lesson is saved under its id, so ids must not change. Lessons don't count towards statistics or levels. The course and the finger guide are for US QWERTY.

## Balloon game

The rules are in `packages/engine/src/game/balloons.js`, the page in `apps/web/src/components/game/`. Balloons carry one letter each, and three missed ones end the game. A pop is worth 10 points, times 1 to 5 depending on the streak, and every 10 pops raise the speed, up to level 10. A wrong key ends the streak and lifts every balloon a little. Gold, double, bomb, ice and heart balloons join from level 2 to 5 (`BALLOON_KINDS`). Games don't count towards statistics or levels, because single keys say little about WPM. The best score for each difficulty is saved.

## Offline use

The production build includes a service worker that saves the whole app on the first visit, so it opens and works without a connection, including the guides. It isn't active in `npm run dev`. New versions download in the background and wait for the user to accept them. Installing needs HTTPS (or localhost): use Settings in Chrome and Edge, or Share > Add to Home Screen on an iPhone.

After changing the logo, run `node apps/web/scripts/make-icons.js`.

## Statistics

- Averages count every test equally. Days, weeks (from Monday) and months follow the device's time zone.
- A streak day needs a finished test of 15 seconds or more.
- Weak characters need 20 attempts and weak words 3, with at least 2 mistakes, across the latest 100 tests. Corrected mistakes count.
- Results from version 1 hold totals only, so they have no consistency or mistake detail.
