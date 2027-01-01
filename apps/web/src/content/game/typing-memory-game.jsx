import Breadcrumbs from '../../components/Breadcrumbs.jsx';
import PageLinks from '../../components/PageLinks.jsx';
import MemoryGame from '../../components/game/MemoryGame.jsx';
import { PAGES } from '../../site/pages.js';

const PATH = '/typing-memory-game';

export default function TypingMemoryGame() {
  return (
    <>
      <Breadcrumbs path={PATH} />
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-balance sm:text-4xl">{PAGES[PATH].heading}</h1>
      <p className="mt-3 max-w-prose text-lg text-muted">Look, remember, type. How many words can you hold?</p>
      <div className="mt-6 mb-16"><MemoryGame /></div>
      <div className="prose">
        <h2>How to play</h2>
        <ol>
          <li>A phrase appears. The bar below it shows how long you can still look.</li>
          <li>When it is gone, type it from memory and press Enter.</li>
          <li>If it is right, the next phrase is one word longer.</li>
          <li>If not, you lose a life and get another phrase of the same length. Three mistakes end the game.</li>
        </ol>
        <p>The order of the words counts. Capitals and extra spaces don't, and you can correct yourself before you press Enter.</p>
        <h2>Ways to remember more</h2>
        <ul>
          <li>Say the words in your head, in order, and keep repeating them while you type.</li>
          <li>Join them into a small story or picture, however silly.</li>
          <li>Split long phrases into groups of three or four words.</li>
        </ul>
        <h2>What it is good for</h2>
        <p>
          Quick typists read a few words ahead and hold them in mind while their fingers catch up. This game practices that part on its
          own. You also can't look back at the text, so your eyes are free to stay on the screen.
        </p>
      </div>
      <section className="mt-14">
        <h2 className="mb-5 text-lg font-semibold">More games</h2>
        <PageLinks paths={PAGES[PATH].related} />
      </section>
    </>
  );
}
