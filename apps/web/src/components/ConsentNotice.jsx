import Button from './Button.jsx';
import { setAnalyticsConsent } from '../utils/analytics.js';

/** Both answers look the same, so neither is pushed. */
export default function ConsentNotice() {
  return (
    <section
      aria-label="Analytics"
      className="sticky bottom-4 mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-lg border border-line bg-raised px-4 py-3"
    >
      <p className="max-w-prose">
        May we use Google Analytics cookies to see how the site is used? What you type is never sent.{' '}
        <a href="/privacy" className="underline underline-offset-4 hover:text-accent">Privacy</a>
      </p>
      <div className="flex gap-3">
        <Button onClick={() => setAnalyticsConsent(false)}>Decline</Button>
        <Button onClick={() => setAnalyticsConsent(true)}>Accept</Button>
      </div>
    </section>
  );
}
