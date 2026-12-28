import { breadcrumbs } from '../site/pages.js';

export default function Breadcrumbs({ path }) {
  const trail = breadcrumbs(path);
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-x-2 text-sm text-muted">
        {trail.map((step, i) =>
          i < trail.length - 1 ? (
            <li key={step.path} className="flex items-center gap-2">
              <a href={step.path} className="py-1 underline underline-offset-4 hover:text-text">{step.label}</a>
              <span aria-hidden="true">/</span>
            </li>
          ) : (
            <li key={step.path} aria-current="page" className="py-1">{step.label}</li>
          ),
        )}
      </ol>
    </nav>
  );
}
