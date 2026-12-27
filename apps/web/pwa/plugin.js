import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';

/** Writes the service worker, listing every file of the finished build. */
export function serviceWorker() {
  let outDir;
  return {
    name: 'typemaster-service-worker',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const source = readFileSync(new URL('./sw.js', import.meta.url), 'utf8');
      const files = readdirSync(outDir, { recursive: true })
        .map(String)
        .filter((file) => file !== 'sw.js' && statSync(path.join(outDir, file)).isFile())
        .sort();

      const hash = createHash('sha256').update(source);
      for (const file of files) hash.update(file).update(readFileSync(path.join(outDir, file)));
      // Hosts may redirect /index.html to /, and redirects can't be served offline.
      const urls = files.map((file) => (file === 'index.html' ? '/' : `/${file.replaceAll('\\', '/')}`));

      writeFileSync(
        path.join(outDir, 'sw.js'),
        source
          .replace('__VERSION__', hash.digest('hex').slice(0, 12))
          .replace('__FILES__', () => JSON.stringify(urls, null, 2)),
      );
    },
  };
}
