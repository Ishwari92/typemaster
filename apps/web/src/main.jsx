import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/figtree';
import '@fontsource-variable/jetbrains-mono';
import './index.css';
import App from './App.jsx';
import { startRouter } from './site/router.js';
import { startAnalytics } from './utils/analytics.js';
import { startPwa } from './utils/pwa.js';

startPwa();
const ready = startRouter();
startAnalytics(import.meta.env.VITE_GA_MEASUREMENT_ID); // after old addresses are redirected

// The page's text is loaded first, so the static page is replaced by the same thing in one step.
ready.then(() =>
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  ),
);
