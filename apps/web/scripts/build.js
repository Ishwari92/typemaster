/*
 * Builds the site. After the usual Vite build, every page in src/site/pages.js
 * is written as its own HTML file, so search engines and link previews get its
 * text and tags without running JavaScript. Then come the files that depend on
 * those pages: the sitemap, robots.txt, Netlify's rules and the service worker.
 */
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build, loadEnv } from 'vite';
import { writeServiceWorker } from '../pwa/build.js';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const DIST = path.join(WEB, 'dist');
const STATIC = path.join(WEB, '.static');
const TEXT_FONT = 'figtree-latin-wght-normal';
const TYPING_FONT = 'jetbrains-mono-latin-wght-normal';
const TYPING_PAGES = ['home', 'test', 'landing', 'game', 'games', 'lessons', 'daily'];

const env = loadEnv('production', path.join(WEB, '../..'), '');

/** SITE_URL, or on Netlify the site's main address, which Netlify provides as URL. */
function findSiteUrl() {
  const given = env.SITE_URL || (env.NETLIFY && env.URL);
  if (!given) {
    console.warn('\nSITE_URL is not set: canonical links and the sitemap will point to localhost.\n');
    return 'http://localhost:4173';
  }
  const url = new URL(given);
  if (url.hostname !== 'localhost') url.protocol = 'https:';
  return url.origin;
}

const escape = (text) => text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const meta = (key, name, content) => `<meta ${key}="${name}" content="${escape(content)}" />`;

function replaceOnce(html, search, replacement) {
  if (html.split(search).length !== 2) throw new Error(`index.html should contain this once: ${search}`);
  return html.replace(search, () => replacement);
}

function tagsFor(head, preloads) {
  return [
    ...preloads,
    meta('name', 'robots', head.robots),
    head.canonical && `<link rel="canonical" href="${escape(head.canonical)}" />`,
    env.GOOGLE_SITE_VERIFICATION && meta('name', 'google-site-verification', env.GOOGLE_SITE_VERIFICATION),
    meta('property', 'og:site_name', 'TypeMaster'),
    meta('property', 'og:type', head.type),
    meta('property', 'og:title', head.title),
    meta('property', 'og:description', head.description),
    head.canonical && meta('property', 'og:url', head.canonical),
    meta('property', 'og:image', head.image),
    meta('property', 'og:image:width', '1200'),
    meta('property', 'og:image:height', '630'),
    meta('property', 'og:image:alt', 'TypeMaster, a free typing speed test'),
    meta('name', 'twitter:card', 'summary_large_image'),
    head.jsonLd &&
      `<script type="application/ld+json">${JSON.stringify(head.jsonLd).replaceAll('<', '\\u003c')}</script>`,
  ].filter(Boolean);
}

const siteUrl = findSiteUrl();
const shared = { root: WEB, configFile: path.join(WEB, 'vite.config.js') };
await build({ ...shared, build: { manifest: true, emptyOutDir: true } });
await build({
  ...shared,
  logLevel: 'warn',
  publicDir: false,
  build: { ssr: 'src/entry-static.jsx', outDir: STATIC, emptyOutDir: true },
});

const { INDEXED_PATHS, PAGES, headFor, render } = await import(pathToFileURL(path.join(STATIC, 'entry-static.js')));
const manifest = JSON.parse(readFileSync(path.join(DIST, '.vite/manifest.json'), 'utf8'));
const template = readFileSync(path.join(DIST, 'index.html'), 'utf8');
const defaults = {
  title: template.match(/<title>.*?<\/title>/)[0],
  description: template.match(/<meta name="description"[^>]*>/)[0],
};
const assets = readdirSync(path.join(DIST, 'assets'));
function preloadFont(font) {
  const file = assets.find((name) => name.startsWith(`${font}-`) && name.endsWith('.woff2'));
  if (!file) throw new Error(`Font not found in the build: ${font}`);
  return `<link rel="preload" href="/assets/${file}" as="font" type="font/woff2" crossorigin />`;
}

async function writePage(pagePath, file) {
  const head = headFor(pagePath, siteUrl);
  const content = PAGES[pagePath]?.file && manifest[`src/content/${PAGES[pagePath].file}.jsx`].file;
  const preloads = [
    preloadFont(TEXT_FONT),
    TYPING_PAGES.includes(PAGES[pagePath]?.name) && preloadFont(TYPING_FONT),
    content && `<link rel="modulepreload" crossorigin href="/${content}" />`,
  ];
  let html = replaceOnce(template, defaults.title, `<title>${escape(head.title)}</title>`);
  html = replaceOnce(html, defaults.description, meta('name', 'description', head.description));
  html = replaceOnce(html, '</head>', `  ${tagsFor(head, preloads).join('\n    ')}\n  </head>`);
  html = replaceOnce(html, '<div id="root"></div>', `<div id="root" data-static>${await render(pagePath)}</div>`);
  const target = path.join(DIST, file);
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, html);
}

const paths = Object.keys(PAGES);
for (const pagePath of paths) await writePage(pagePath, pagePath === '/' ? 'index.html' : `${pagePath.slice(1)}.html`);
await writePage('/404', '404.html');

const urls = INDEXED_PATHS.map((pagePath) => {
  const { published, updated } = PAGES[pagePath];
  const changed = updated ?? published;
  return `  <url><loc>${escape(siteUrl + pagePath)}</loc>${changed ? `<lastmod>${changed}</lastmod>` : ''}</url>`;
});
writeFileSync(
  path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`);

// Every real page is listed, so any other address gets 404.html with status 404.
writeFileSync(
  path.join(DIST, '_redirects'),
  paths.filter((p) => p !== '/').map((p) => `${p} ${p}.html 200!\n`).join(''),
);

rmSync(path.join(DIST, '.vite'), { recursive: true });
rmSync(STATIC, { recursive: true });
writeServiceWorker(DIST);
console.log(`\nWrote ${paths.length} pages for ${siteUrl}`);
process.exit(0); // rendering leaves React's scheduler open
