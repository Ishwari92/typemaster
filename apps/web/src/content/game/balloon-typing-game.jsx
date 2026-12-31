import Breadcrumbs from '../../components/Breadcrumbs.jsx';
import PageLinks from '../../components/PageLinks.jsx';
import BalloonGame from '../../components/game/BalloonGame.jsx';
import { PAGES } from '../../site/pages.js';

const PATH = '/balloon-typing-game';

export default function BalloonTypingGame() {
  return (
    <>
      <Breadcrumbs path={PATH} />
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-balance sm:text-4xl">{PAGES[PATH].heading}</h1>
      <p className="mt-3 max-w-prose text-lg text-muted">
        Each balloon carries a letter. Press it before the balloon reaches the top.
      </p>
      <div className="mt-6 mb-16"><BalloonGame /></div>
      <div className="prose">
        <h2>How to play</h2>
        <ul>
          <li>Press the letter on a balloon to pop it. Any order works, and you don't need Shift.</li>
          <li>The same letter is never on screen twice.</li>
          <li>A wrong key ends your streak and lifts every balloon a little.</li>
          <li>Three balloons that reach the top end the game. Press Escape to pause.</li>
        </ul>
        <h2>Special balloons</h2>
        <ul>
          <li><strong>Gold</strong> (star, from level 2) is worth 50 points, but it is quick. Missing it costs nothing.</li>
          <li><strong>Double</strong> (×2, from level 3) changes to a new letter after the first one.</li>
          <li><strong>Bomb</strong> (black, from level 4) costs a life if you press its letter. Let it float away.</li>
          <li><strong>Ice</strong> (snowflake, from level 5) slows everything for four seconds.</li>
          <li><strong>Heart</strong> (from level 5) gives a life back. It only comes when you have lost one.</li>
        </ul>
        <h2>Choose a difficulty</h2>
        <ul>
          <li><strong>Easy</strong> uses only the home row: A, S, D, F, G, H, J, K and L. Start here if you are learning to touch type.</li>
          <li><strong>Medium</strong> uses the whole alphabet.</li>
          <li><strong>Hard</strong> uses the whole alphabet at a higher speed.</li>
        </ul>
        <h2>How points work</h2>
        <p>
          A plain balloon is worth 10 points. Every ten in a row without a wrong key or a miss raise the bonus, up to five times the
          points.
        </p>
        <p>
          After every ten balloons the level goes up: they rise faster and arrive sooner. By level 10
          they are about three and a half times as fast as at the start.
        </p>
        <h2>What it is good for</h2>
        <p>
          The game trains one thing: knowing where each letter is without looking for it. That is the first step to typing
          faster, and it is hard to practice with whole words, where you can guess the next letter.
        </p>
        <p>
          Keep your fingers on the home row and use the correct finger for each letter, even if you miss a few balloons at first.{' '}
          <a href="/learn/touch-typing-for-beginners">Touch typing for beginners</a> shows which finger goes where.
        </p>
        <p>
          Games don't count towards your statistics or level. To measure your speed, take a{' '}
          <a href="/one-minute-typing-test">1 minute typing test</a>.
        </p>
      </div>
      <section className="mt-14">
        <h2 className="mb-5 text-lg font-semibold">Related</h2>
        <PageLinks paths={PAGES[PATH].related} />
      </section>
    </>
  );
}
