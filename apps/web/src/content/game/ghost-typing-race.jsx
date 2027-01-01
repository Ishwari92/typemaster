import Breadcrumbs from '../../components/Breadcrumbs.jsx';
import PageLinks from '../../components/PageLinks.jsx';
import RaceGame from '../../components/game/RaceGame.jsx';
import { PAGES } from '../../site/pages.js';

const PATH = '/ghost-typing-race';

export default function GhostTypingRace() {
  return (
    <>
      <Breadcrumbs path={PATH} />
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-balance sm:text-4xl">{PAGES[PATH].heading}</h1>
      <p className="mt-3 max-w-prose text-lg text-muted">Race your own best run, or send a friend a link to race yours.</p>
      <div className="mt-6 mb-16"><RaceGame /></div>
      <div className="prose">
        <h2>How to play</h2>
        <ol>
          <li>Choose a ghost and press Start. The race begins with your first key.</li>
          <li>Type the twenty words. Your marker moves with every right key.</li>
          <li>A wrong key doesn't move you on, so press the right one and continue.</li>
          <li>Reach the flag before the ghost does.</li>
        </ol>
        <h2>Who is the ghost?</h2>
        <p>
          At first it is a steady runner at the speed you choose. Once you have finished a race, your fastest run becomes the ghost. It
          speeds up and slows down word by word, exactly as you did.
        </p>
        <h2>Race a friend</h2>
        <p>
          After a race, press <strong>Challenge a friend</strong>. The link holds your run, so your friend gets the same words and sees
          your ghost beside them. You don't have to be online at the same time, and nobody needs an account.
        </p>
        <p>The link holds only the words' number and your times, not your name. Nothing is stored on a server.</p>
        <h2>Repeat or change the text</h2>
        <p>
          <strong>Repeat same text</strong> gives you the same words again, as often as you like. That is a good way to practice a hard
          stretch until it flows. <strong>New text</strong> brings different words, which is the fairer test of your speed.
        </p>
      </div>
      <section className="mt-14">
        <h2 className="mb-5 text-lg font-semibold">More games</h2>
        <PageLinks paths={PAGES[PATH].related} />
      </section>
    </>
  );
}
