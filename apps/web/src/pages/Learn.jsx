import Breadcrumbs from '../components/Breadcrumbs.jsx';
import PageLinks from '../components/PageLinks.jsx';
import { ARTICLE_PATHS, LANDING_PATHS } from '../site/pages.js';

export default function Learn() {
  return (
    <>
      <Breadcrumbs path="/learn" />
      <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Learn to type faster</h1>
      <p className="mt-3 max-w-prose text-lg text-muted">
        Short guides to typing well. New to it? Start with the <a href="/typing-lessons" className="text-accent underline underline-offset-4">typing lessons</a>. Already comfortable? Start with speed.
      </p>
      <section className="mt-10">
        <h2 className="mb-5 text-lg font-semibold">Guides</h2>
        <PageLinks paths={ARTICLE_PATHS} />
      </section>
      <section className="mt-14">
        <h2 className="mb-5 text-lg font-semibold">Tests to practice with</h2>
        <PageLinks paths={LANDING_PATHS} />
      </section>
    </>
  );
}
