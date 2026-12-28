import { PAGES } from '../site/pages.js';

/** Links to other pages, each with a line on what is there. */
export default function PageLinks({ paths }) {
  return (
    <ul className="grid gap-x-10 sm:grid-cols-2">
      {paths.map((path) => (
        <li key={path} className="border-t border-line">
          <a href={path} className="group block py-4">
            <span className="font-medium transition-colors group-hover:text-accent">{PAGES[path].label}</span>
            <span className="mt-0.5 block text-sm text-muted">{PAGES[path].summary}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
