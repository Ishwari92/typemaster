import { PAGES, breadcrumbs, pageAt } from './pages.js';

const SITE_NAME = 'TypeMaster';

function structuredData(path, siteUrl) {
  const page = pageAt(path);
  const url = siteUrl + path;
  const publisher = { '@type': 'Organization', name: SITE_NAME, url: `${siteUrl}/` };

  if (path === '/') {
    return [
      { '@type': 'WebSite', '@id': `${url}#website`, name: SITE_NAME, url, inLanguage: 'en' },
      {
        '@type': 'WebApplication',
        name: SITE_NAME,
        url,
        description: page.description,
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript',
        offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
      },
    ];
  }
  const graph = [];
  if (page.name === 'article') {
    graph.push({
      '@type': 'Article',
      headline: page.heading,
      description: page.description,
      image: `${siteUrl}/og.png`,
      datePublished: page.published,
      dateModified: page.updated ?? page.published,
      author: publisher,
      publisher,
      mainEntityOfPage: url,
      inLanguage: 'en',
    });
  }
  graph.push({
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbs(path).map((step, i) => ({
      '@type': 'ListItem', position: i + 1, name: step.label, item: siteUrl + step.path,
    })),
  });
  return graph;
}

/** What search engines and link previews are told about a page. */
export function headFor(path, siteUrl) {
  const page = pageAt(path);
  const indexed = page.index !== false;
  return {
    title: page.title,
    description: page.description,
    canonical: path in PAGES ? siteUrl + path : null,
    robots: indexed ? 'index, follow, max-image-preview:large' : 'noindex, follow',
    type: page.name === 'article' ? 'article' : 'website',
    image: `${siteUrl}/og.png`,
    jsonLd: indexed ? { '@context': 'https://schema.org', '@graph': structuredData(path, siteUrl) } : null,
  };
}

/** Keeps the head right while moving between pages without a reload. */
export function updateHead(path) {
  const { title, description, robots } = headFor(path, '');
  const set = (selector, name, value) => document.querySelector(selector)?.setAttribute(name, value);
  document.title = title;
  set('meta[name="description"]', 'content', description);
  set('meta[name="robots"]', 'content', robots);
  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) canonical.href = new URL(path, canonical.href).href;
  // Describes the page it was loaded with. Crawlers load each page afresh.
  document.querySelector('script[type="application/ld+json"]')?.remove();
}
