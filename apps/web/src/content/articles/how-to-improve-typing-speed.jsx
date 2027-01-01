import Shot from '../../components/Shot.jsx';
import weakKeys from '../../images/weak-keys.webp';

export default function Content() {
  return (
    <>
      <p>
        Typing faster is mostly about removing pauses. Watch someone quick and you will notice that their fingers do not race. They
        simply never stop. So start by finding out where you stop.
      </p>
      <h2>Step 1: Get an honest starting point</h2>
      <p>
        Take the <a href="/one-minute-typing-test">1 minute typing test</a> three times and write down the middle score, with its
        accuracy. Do it on the keyboard you use every day.
      </p>
      <h2>Step 2: Find what slows you down</h2>
      <p>It is usually one of these:</p>
      <ul>
        <li><strong>Looking down.</strong> Every glance at the keyboard costs time, and more to find your place again on the screen.</li>
        <li><strong>Correcting.</strong> If your accuracy is under about 95 percent, fixing mistakes is probably your biggest delay.</li>
        <li><strong>Hesitating on certain keys.</strong> Often numbers, punctuation, or letters under the weaker fingers.</li>
        <li><strong>Reading one word at a time.</strong> Your hands finish a word before your eyes have reached the next.</li>
      </ul>
      <Shot src={weakKeys} height={430} alt="The statistics page listing the characters missed most often">
        An example from the <a href="/statistics">statistics</a> page: the keys missed most, and what was typed instead.
      </Shot>
      <h2>Step 3: Work on that one thing</h2>
      <h3>If you look down</h3>
      <p>
        Lay a light cloth over your hands, or simply decide not to look for five minutes. You will be slower at first. Use{' '}
        <a href="/typing-test-for-beginners">easy words</a> so that finding keys is the only challenge.
      </p>
      <h3>If you correct a lot</h3>
      <p>
        Slow down by about a fifth and stay there until mistakes are rare. The{' '}
        <a href="/learn/how-to-improve-typing-accuracy">accuracy guide</a> has more on this.
      </p>
      <h3>If certain keys stop you</h3>
      <p>
        Your <a href="/statistics">statistics</a> list your weakest characters and words after a few tests. Put them into a short
        custom text and type it daily for a week.
      </p>
      <h3>If you read word by word</h3>
      <p>
        Practice moving your eyes to the next word while your fingers finish the current one. Whole sentences are best for this, so
        use the <a href="/english-typing-test">English typing test</a>.
      </p>
      <h2>Step 4: Push, then settle</h2>
      <p>
        Once you are accurate, practice in two gears. Take one short test faster than you can control and accept the mistakes. Then
        take one at a pace where you make almost none. The fast run shows your fingers what is possible, and the calm one makes it
        reliable.
      </p>
      <h2>Let your keys overlap</h2>
      <p>
        Quick typists often press the next key before they have let go of the last one. A{' '}
        <a href="https://userinterfaces.aalto.fi/136Mkeystrokes/">study of 168,000 volunteers</a> led by researchers at Aalto
        University found this overlap, called rollover, to be surprisingly common, and linked it to faster typing. You do not need
        to force it. It appears by itself when your hands are relaxed and each finger moves on its own.
      </p>
      <h2>What to expect</h2>
      <p>
        Progress comes in steps, not a straight line. Expect flat weeks. Compare monthly averages rather than single tests, and
        change one thing at a time so that you know what helped.
      </p>
    </>
  );
}
