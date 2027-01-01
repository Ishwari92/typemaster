import Breadcrumbs from '../../components/Breadcrumbs.jsx';
import Button from '../../components/Button.jsx';
import { setAnalyticsConsent, useAnalyticsConsent } from '../../utils/analytics.js';

const STATUS = {
  unasked: 'You have not chosen yet, so analytics is off.',
  granted: 'Analytics is on for this browser.',
  denied: 'Analytics is off for this browser.',
};

function AnalyticsChoice() {
  const consent = useAnalyticsConsent();
  if (consent === 'off') return null;
  const on = consent === 'granted';
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <span role="status">{STATUS[consent]}</span>
      <Button onClick={() => setAnalyticsConsent(!on)}>{on ? 'Turn analytics off' : 'Turn analytics on'}</Button>
    </p>
  );
}

export default function Privacy() {
  return (
    <>
      <Breadcrumbs path="/privacy" />
      <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Privacy</h1>
      <div className="prose mt-6">
        <p>TypeMaster works without an account and never asks for your name or email address.</p>
        <h2>What stays on your device</h2>
        <p>
          Your results, lesson progress, daily and game scores, settings and any custom text are saved in this browser and are not sent to us. The saved results
          include which keys and words you got wrong, which is how the statistics page finds your weak spots.
        </p>
        <p>
          To delete your test results, use the clear button on the <a href="/statistics">statistics page</a>. Clearing this
          site's data in your browser removes everything.
        </p>
        <h2>Analytics</h2>
        <p>
          If this site uses Google Analytics, it asks you first. Nothing is loaded from Google and no analytics cookie is
          set unless you accept. If your browser sends a Global Privacy Control signal, we treat that as a no.
        </p>
        <p>If you accept, Google Analytics records:</p>
        <ul>
          <li>the pages you visit, roughly how long you stay, and the site that sent you here;</li>
          <li>your approximate location (country and city), browser, and type of device;</li>
          <li>
            test events: starting, restarting, finishing or sharing a test, the test type you chose, your WPM, accuracy
            and duration, and theme changes.
          </li>
        </ul>
        <p>
          It never receives the words you type, your custom text, or which keys you missed. Advertising features are
          switched off. Google explains its side in{' '}
          <a href="https://policies.google.com/technologies/partner-sites">how Google uses information from sites</a>.
        </p>
        <AnalyticsChoice />
        <h2>Hosting</h2>
        <p>
          Like any website, the company that hosts this one handles your IP address in order to send you its pages, and may
          keep it in server logs for a limited time.
        </p>
      </div>
    </>
  );
}
