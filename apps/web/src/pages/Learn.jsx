import Breadcrumbs from '../components/Breadcrumbs.jsx';
import PageLinks from '../components/PageLinks.jsx';
import { ARTICLE_PATHS, LANDING_PATHS, PAGES } from '../site/pages.js';

export default function Learn() {
  return (
    <>
      <Breadcrumbs path="/learn" />
      <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Learn to type faster</h1>
      <p className="mt-3 max-w-prose text-lg text-muted">
        Short guides to typing well. New to it? Start with the <a href="/typing-lessons" className="text-accent underline underline-offset-4">typing lessons</a>. Already comfortable? Start with speed.
      </p>
      <section className="mt-10">
        <h2 className="text-lg font-semibold">Guides, in the order to read them</h2>
        <ol className="mt-5 grid gap-4 sm:grid-cols-2">
          {ARTICLE_PATHS.map((path, i) => (
            <li key={path}>
              <a href={path} className="group flex h-full gap-4 rounded-lg border border-line p-4 transition-colors hover:border-muted">
                <span className="grid size-9 shrink-0 place-items-center rounded-full border border-accent font-mono font-semibold text-accent">{i + 1}</span>
                <span>
                  <span className="font-medium transition-colors group-hover:text-accent">{PAGES[path].label}</span>
                  <span className="mt-0.5 block text-sm text-muted">{PAGES[path].summary}</span>
                </span>
              </a>
            </li>
          ))}
        </ol>
      </section>
      <section className="mt-14">
        <h2 className="mb-5 text-lg font-semibold">Tests to practice with</h2>
        <PageLinks paths={LANDING_PATHS} />
      </section>
    </>
  );
}
