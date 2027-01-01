import Breadcrumbs from '../../components/Breadcrumbs.jsx';
import PageLinks from '../../components/PageLinks.jsx';
import balloon from '../../images/game-balloon.webp';
import boss from '../../images/game-boss.webp';
import memory from '../../images/game-memory.webp';
import race from '../../images/game-race.webp';
import { PAGES } from '../../site/pages.js';

const PATH = '/typing-games';
const GAMES = [
  { path: '/typing-boss-battle', image: boss, trains: 'Accuracy under pressure' },
  { path: '/ghost-typing-race', image: race, trains: 'Speed' },
  { path: '/typing-memory-game', image: memory, trains: 'Reading ahead' },
  { path: '/balloon-typing-game', image: balloon, trains: 'Finding each key. Best for beginners' },
];

export default function TypingGames() {
  return (
    <>
      <Breadcrumbs path={PATH} />
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-balance sm:text-4xl">{PAGES[PATH].heading}</h1>
      <p className="mt-3 max-w-prose text-lg text-muted">Four games, each training a different part of typing. Choose one and play.</p>
      <ul className="mt-8 grid gap-6 sm:grid-cols-2">
        {GAMES.map(({ path, image, trains }) => (
          <li key={path}>
            <a href={path} className="group block h-full overflow-hidden rounded-xl border border-line transition-colors hover:border-accent">
              <img src={image} width={760} height={440} alt="" className="h-auto w-full border-b border-line" />
              <span className="block p-5">
                <span className="text-xl font-bold transition-colors group-hover:text-accent">{PAGES[path].label}</span>
                <span className="mt-1 block text-muted">{PAGES[path].summary}</span>
                <span className="mt-3 block text-sm">Trains: {trains}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <div className="prose mt-16">
        <h2>Which game should I start with?</h2>
        <p>
          If you still look for the keys, start with the <a href="/balloon-typing-game">balloon game</a> on Easy, which uses only the
          home row. Once words come without looking, the <a href="/typing-boss-battle">boss battle</a> and the{' '}
          <a href="/ghost-typing-race">ghost race</a> reward you for staying accurate while you speed up.
        </p>
        <h2>Do games make you type faster?</h2>
        <p>
          They help with repetition, which is most of the work, and they make it easier to come back tomorrow. They don't teach you
          which finger to use, so combine them with the <a href="/typing-lessons">typing lessons</a>.
        </p>
        <p>Games don't count towards your statistics or level. Your best scores are saved in this browser.</p>
      </div>
      <section className="mt-14">
        <h2 className="mb-5 text-lg font-semibold">Related</h2>
        <PageLinks paths={PAGES[PATH].related} />
      </section>
    </>
  );
}
