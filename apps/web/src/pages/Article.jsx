import Breadcrumbs from '../components/Breadcrumbs.jsx';
import PageLinks from '../components/PageLinks.jsx';
import { PAGES } from '../site/pages.js';
import { contentOf } from '../site/router.js';

// One wording everywhere, so the static page and the app agree.
const DATE = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' });

export default function Article({ path }) {
  const page = PAGES[path];
  const content = contentOf(path);
  const date = page.updated ?? page.published;
  return (
    <>
      <Breadcrumbs path={path} />
      <article className="mt-4">
        <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">{page.heading}</h1>
        <p className="mt-3 text-sm text-muted">
          {page.updated ? 'Updated' : 'Published'} <time dateTime={date}>{DATE.format(new Date(date))}</time>
        </p>
        {content && <div className="prose mt-8">{content}</div>}
      </article>
      <section className="mt-14">
        <h2 className="mb-5 text-lg font-semibold">Next</h2>
        <PageLinks paths={page.related} />
      </section>
    </>
  );
}
