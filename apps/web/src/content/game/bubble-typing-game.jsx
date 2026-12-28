import Breadcrumbs from '../../components/Breadcrumbs.jsx';
import PageLinks from '../../components/PageLinks.jsx';
import BubbleGame from '../../components/game/BubbleGame.jsx';
import { PAGES } from '../../site/pages.js';

const PATH = '/bubble-typing-game';

export default function BubbleTypingGame() {
  return (
    <>
      <Breadcrumbs path={PATH} />
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-balance sm:text-4xl">{PAGES[PATH].heading}</h1>
      <p className="mt-3 max-w-prose text-lg text-muted">
        Words float up in bubbles. Type them before they reach the top.
      </p>
      <div className="mt-6 mb-16"><BubbleGame /></div>
      <div className="prose">
        <h2>How to play</h2>
        <ul>
          <li>Type the first letter of a word to choose its bubble. No two bubbles on screen start with the same letter.</li>
          <li>Finish the word to pop it. You don't need space or Enter, and capitals don't matter.</li>
          <li>A wrong letter doesn't undo your progress, but it ends your streak.</li>
          <li>Press backspace to let go of a bubble and type a more urgent one. Press Escape to pause.</li>
          <li>Three bubbles that reach the top end the game.</li>
        </ul>
        <h2>How points work</h2>
        <p>
          Each letter in a popped word is worth 10 points. Every five bubbles in a row without a mistake or a miss raise the
          bonus, up to five times the points. After every ten bubbles the level goes up: bubbles rise faster and arrive sooner.
        </p>
        <h2>What it is good for</h2>
        <p>
          The game trains something a normal test doesn't: finding the first key quickly after looking somewhere else. That is
          close to how you type at work, where you glance at a document and back. The bonus also rewards clean typing, because
          one mistake costs more points than a short pause.
        </p>
        <h2>Three tips</h2>
        <ul>
          <li>Look at the top of the field first. Bubbles turn red when they are about to escape.</li>
          <li>While you finish one word, pick the next. Your fingers can manage the last letters alone.</li>
          <li>Slow down when your bonus is high. Keeping it is worth more than speed.</li>
        </ul>
        <p>
          Games don't count towards your statistics or level, since waiting for bubbles would distort your average speed. To
          measure yourself, take a <a href="/one-minute-typing-test">1 minute typing test</a>.
        </p>
      </div>
      <section className="mt-14">
        <h2 className="mb-5 text-lg font-semibold">Related</h2>
        <PageLinks paths={PAGES[PATH].related} />
      </section>
    </>
  );
}
