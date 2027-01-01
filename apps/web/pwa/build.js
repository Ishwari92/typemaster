import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';

// For hosts and search engines, not for people using the app offline. Pictures
// (.webp) would double the download of every update, so they need a connection.
const NOT_FOR_VISITORS = /^(sw\.js|_redirects|404\.html|robots\.txt|sitemap\.xml|og\.png|google\w+\.html|.*\.webp)$/;

/** The address a file is served at: pages have no ".html". */
const urlOf = (file) => (file === 'index.html' ? '/' : `/${file.replace(/\.html$/, '')}`);

/** Writes the service worker, listing every file of the finished build. */
export function writeServiceWorker(outDir) {
  const source = readFileSync(new URL('./sw.js', import.meta.url), 'utf8');
  const files = readdirSync(outDir, { recursive: true })
    .map((file) => String(file).replaceAll('\\', '/'))
    .filter((file) => !NOT_FOR_VISITORS.test(file) && statSync(path.join(outDir, file)).isFile())
    .sort();

  const hash = createHash('sha256').update(source);
  for (const file of files) hash.update(file).update(readFileSync(path.join(outDir, file)));

  writeFileSync(
    path.join(outDir, 'sw.js'),
    source
      .replace('__VERSION__', hash.digest('hex').slice(0, 12))
      .replace('__FILES__', () => JSON.stringify(files.map(urlOf), null, 2)),
  );
}
