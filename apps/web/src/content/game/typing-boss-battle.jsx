import Breadcrumbs from '../../components/Breadcrumbs.jsx';
import PageLinks from '../../components/PageLinks.jsx';
import BossGame from '../../components/game/BossGame.jsx';
import { PAGES } from '../../site/pages.js';

const PATH = '/typing-boss-battle';

export default function TypingBossBattle() {
  return (
    <>
      <Breadcrumbs path={PATH} />
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-balance sm:text-4xl">{PAGES[PATH].heading}</h1>
      <p className="mt-3 max-w-prose text-lg text-muted">Your words are your weapon. Attack, or block the next strike?</p>
      <div className="mt-6 mb-16"><BossGame /></div>
      <div className="prose">
        <h2>How to play</h2>
        <ol>
          <li>Two words are always on offer. The first letter you type chooses one of them.</li>
          <li>Finish the <strong>attack</strong> word to hurt the boss. Longer words do more damage.</li>
          <li>The boss charges up all the time. Finish the <strong>block</strong> word to set the charge back to zero.</li>
          <li>If the bar fills up, the boss strikes and you lose a life. You have three. Press Escape to pause.</li>
        </ol>
        <h2>When to attack and when to block</h2>
        <p>
          Blocking does no damage, so blocking too often makes the fight longer. Blocking too late costs a life. The bar turns red when
          it is time to decide. Once you have started a word you have to finish it, so don't begin a long attack with the bar nearly
          full.
        </p>
        <h2>Bonus damage</h2>
        <p>
          Four words in a row without a wrong key double your damage, and eight triple it. A wrong key or a strike ends the bonus. That
          makes careful typing stronger than hurried typing, just as in real work.
        </p>
        <h2>The five bosses</h2>
        <p>
          Inky, Grumblor, Hexa, Magmaw and Lord Typo each have more health than the one before, charge faster and bring longer words.
          Beat all five to win, with extra points for every life you have left.
        </p>
        <h2>What it is good for</h2>
        <p>
          You learn to read one word while typing another, and to stay accurate under pressure. If the words are still hard to find on
          the keyboard, begin with the <a href="/balloon-typing-game">balloon game</a> or the{' '}
          <a href="/typing-lessons">typing lessons</a>.
        </p>
      </div>
      <section className="mt-14">
        <h2 className="mb-5 text-lg font-semibold">More games</h2>
        <PageLinks paths={PAGES[PATH].related} />
      </section>
    </>
  );
}
