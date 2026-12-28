import { LANDING_PATHS, PAGES } from '../site/pages.js';

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-line py-8 text-sm text-muted">
      <nav aria-label="All tests">
        <ul className="flex flex-wrap gap-x-6">
          {[...LANDING_PATHS, '/learn', '/privacy'].map((path) => (
            <li key={path}>
              <a href={path} className="inline-block py-2 transition-colors hover:text-text">{PAGES[path].label}</a>
            </li>
          ))}
        </ul>
      </nav>
    </footer>
  );
}
