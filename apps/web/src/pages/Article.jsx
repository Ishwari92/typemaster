import { Children, cloneElement } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import PageLinks from '../components/PageLinks.jsx';
import { ARTICLE_PATHS, PAGES } from '../site/pages.js';
import { contentOf } from '../site/router.js';

// One wording everywhere, so the static page and the app agree.
const DATE = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' });

/** Gives every h2 an id, and lists them. Guides are plain functions without hooks, so they can be called. */
function withSections(content) {
  const sections = [];
  const body = Children.map(content.type().props.children, (child) => {
    if (child?.type !== 'h2') return child;
    const title = Children.toArray(child.props.children).join('');
    const id = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    sections.push({ id, title });
    return cloneElement(child, { id });
  });
  return { body, sections };
}

function Neighbor({ path, next = false }) {
  if (!path) return <span className="max-sm:hidden" />;
  const Icon = next ? ArrowRight : ArrowLeft;
  return (
    <a href={path} rel={next ? 'next' : 'prev'} className={`group flex items-center gap-4 rounded-lg border border-line p-4 hover:border-muted ${next ? 'flex-row-reverse text-right' : ''}`}>
      <Icon size={20} className="shrink-0 text-accent" aria-hidden="true" />
      <span className="flex-1">
        <span className="block text-sm text-muted">{next ? 'Next guide' : 'Previous guide'}</span>
        <span className="font-medium group-hover:text-accent">{PAGES[path].label}</span>
      </span>
    </a>
  );
}

export default function Article({ path }) {
  const page = PAGES[path];
  const content = contentOf(path);
  const { body, sections } = content ? withSections(content) : { body: null, sections: [] };
  const date = page.updated ?? page.published;
  const index = ARTICLE_PATHS.indexOf(path);
  return (
    <>
      <Breadcrumbs path={path} />
      <article className="mt-4">
        <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">{page.heading}</h1>
        <p className="mt-3 text-sm text-muted">
          Guide {index + 1} of {ARTICLE_PATHS.length}. {page.updated ? 'Updated' : 'Published'}{' '}
          <time dateTime={date}>{DATE.format(new Date(date))}</time>
        </p>
        <div className="mt-8 grid items-start gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_14rem]">
          {sections.length > 1 && (
            <nav aria-labelledby="on-this-page" className="rounded-lg border border-line p-4 lg:sticky lg:top-6 lg:order-last">
              <h2 id="on-this-page" className="text-sm font-semibold">On this page</h2>
              <ol className="mt-1 text-sm">
                {sections.map(({ id, title }) => (
                  <li key={id}><a href={`#${id}`} className="block py-1.5 text-muted hover:text-accent">{title}</a></li>
                ))}
              </ol>
            </nav>
          )}
          <div className="prose min-w-0">{body}</div>
        </div>
      </article>
      <nav aria-label="Guides" className="mt-14 grid gap-4 sm:grid-cols-2">
        <Neighbor path={ARTICLE_PATHS[index - 1]} />
        <Neighbor path={ARTICLE_PATHS[index + 1]} next />
      </nav>
      <section className="mt-14">
        <h2 className="mb-5 text-lg font-semibold">Practice and read more</h2>
        <PageLinks paths={page.related} />
      </section>
    </>
  );
}
