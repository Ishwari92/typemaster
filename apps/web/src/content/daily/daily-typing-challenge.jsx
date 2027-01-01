import Breadcrumbs from '../../components/Breadcrumbs.jsx';
import PageLinks from '../../components/PageLinks.jsx';
import DailyChallenge from '../../components/daily/DailyChallenge.jsx';
import { PAGES } from '../../site/pages.js';

const PATH = '/daily-typing-challenge';

export default function DailyTypingChallenge({ settings, onComplete }) {
  return (
    <>
      <Breadcrumbs path={PATH} />
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-balance sm:text-4xl">{PAGES[PATH].heading}</h1>
      <p className="mt-3 max-w-prose text-lg text-muted">
        One text a day, the same for everyone. Your first run counts, so make it a good one.
      </p>
      <div className="mt-6 mb-16"><DailyChallenge settings={settings} onComplete={onComplete} /></div>
      <div className="prose">
        <h2>How it works</h2>
        <ul>
          <li>A new text appears every day at midnight, your time.</li>
          <li>The clock starts on your first key. The first run you finish is your score for the day.</li>
          <li>You can type the text again afterwards, but only for practice.</li>
          <li>Play on consecutive days to build a streak. Missing a day starts it again from zero.</li>
        </ul>
        <h2>A theme for every weekday</h2>
        <ul>
          <li><strong>Monday</strong> is a warm-up: plain lowercase words.</li>
          <li><strong>Tuesday</strong> is a tongue twister for your fingers.</li>
          <li><strong>Wednesday</strong> is full of rare letters such as J, Q, X and Z.</li>
          <li><strong>Thursday</strong> is a line from a classic book or speech.</li>
          <li><strong>Friday</strong> is about numbers.</li>
          <li><strong>Saturday</strong> is a tangle of punctuation.</li>
          <li><strong>Sunday</strong> is a very short story.</li>
        </ul>
        <h2>Compare with friends</h2>
        <p>
          Everyone who plays on the same date gets the same text, so scores can be compared directly. Share your result and it
          shows your speed, your accuracy and a row of squares. Green means no mistakes in that part of the text, yellow means
          one, and red means more. The text itself is never in the message, so nobody's surprise is spoiled.
        </p>
        <h2>Your scores</h2>
        <p>
          Your highest score and streak are saved in this browser, and nothing is sent to us. The run that counts is also added to
          your <a href="/statistics">statistics</a>. To prepare for tomorrow, warm up with a{' '}
          <a href="/one-minute-typing-test">1 minute typing test</a>.
        </p>
      </div>
      <section className="mt-14">
        <h2 className="mb-5 text-lg font-semibold">Related</h2>
        <PageLinks paths={PAGES[PATH].related} />
      </section>
    </>
  );
}
