# TypeMaster

A minimalist typing speed test built with React, Vite and Tailwind CSS. Results and settings are kept in the browser's LocalStorage.

```
npm install
npm run dev      # development server
npm test         # unit tests for scoring, timing, word generation and storage
npm run build    # production build in dist/
npm run preview  # serve the production build
```

Requires Node 22.12 or newer.

## Scoring

- **Correct**: characters that are right in the text as it stands. Deleting one removes its credit, so retyping can't inflate the score.
- **Incorrect**: every wrong keystroke, including ones you fix. Skipping the rest of a word with space counts as one.
- **Total** = correct + incorrect
- **WPM** = (correct / 5) / minutes, **raw WPM** = (total / 5) / minutes, **accuracy** = correct / total × 100
