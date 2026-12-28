import { renderToString } from 'react-dom/server';
import App from './App.jsx';
import { loadPage, setPath } from './site/router.js';

/** Used by the build to write each page as plain HTML. */
export async function render(path) {
  await loadPage(path);
  setPath(path);
  return renderToString(<App />);
}

export { headFor } from './site/head.js';
export { INDEXED_PATHS, PAGES } from './site/pages.js';
