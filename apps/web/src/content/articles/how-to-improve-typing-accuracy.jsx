import Shot from '../../components/Shot.jsx';
import mistakes from '../../images/test-mistakes.webp';

export default function Content() {
  return (
    <>
      <p>
        Accuracy is not a talent, and it is not simply about going slowly. Most people make the same few mistakes again and again.
        Find those, and the rest is repetition.
      </p>
      <h2>Why accuracy comes first</h2>
      <p>
        Your fingers learn whatever you repeat, mistakes included. Fixing an error also takes at least two extra keystrokes, plus the
        time to notice it. In a large{' '}
        <a href="https://userinterfaces.aalto.fi/136Mkeystrokes/">study of 168,000 typists</a>, the faster ones generally made fewer
        errors, not more. Control and speed grow together.
      </p>
      <h2>Know your kind of mistake</h2>
      <ul>
        <li><strong>Neighbors:</strong> <em>r</em> for <em>t</em>, or <em>m</em> for <em>n</em>. Your hand has drifted from the home row, or the wrong finger is reaching.</li>
        <li><strong>Swaps:</strong> <em>teh</em> for <em>the</em>. Your two hands are out of step, usually because you are rushing a familiar word.</li>
        <li><strong>Doubles and gaps:</strong> a letter missing or typed twice. Often a sign of tense hands or uneven pressure.</li>
        <li><strong>Mirror errors:</strong> the right finger on the wrong hand, such as <em>d</em> for <em>k</em>.</li>
        <li><strong>Late Shift:</strong> <em>THe</em> or <em>tHe</em>. Shift was held too long or pressed too late.</li>
      </ul>
      <Shot src={mistakes} height={300} alt="A typing test with two wrong keys shown in red">
        Right letters turn green and wrong keys red. Here an extra letter was typed twice where the space should be.
      </Shot>
      <h2>Find your problem keys</h2>
      <p>
        Take five or six tests, then open your <a href="/statistics">statistics</a>. <strong>Mistakes to work on</strong> shows the characters you miss
        most, once there are enough attempts to be sure. Pick the top two. Two is enough for a week.
      </p>
      <h2>Four exercises that work</h2>
      <h3>1. The 97 percent rule</h3>
      <p>
        Take the <a href="/typing-accuracy-test">typing accuracy test</a> as slowly as you need to reach 97 percent. Then go slightly
        faster. If you fall below, go back a step.
      </p>
      <h3>2. Even beats</h3>
      <p>
        Type easy words to a steady beat, one key per beat, with no rush on the easy letters. A metronome helps. Consistency in your
        result should rise.
      </p>
      <h3>3. Problem pairs</h3>
      <p>If you mix up <em>r</em> and <em>t</em>, paste a line like this into Custom and type it slowly:</p>
      <pre><code>trot tart rate treat start water report letter tree tutor</code></pre>
      <h3>4. No backspace</h3>
      <p>One test a day without corrections. You see your real error rate, and you learn to prevent mistakes instead of repairing them.</p>
      <h2>Check the simple things</h2>
      <ul>
        <li>Go back to the home row between words. F and J have bumps for this reason.</li>
        <li>Keep your wrists straight, and your hands loose.</li>
        <li>Watch the screen, not your fingers.</li>
        <li>Stop when you are tired. Practicing sloppy movements teaches sloppy movements.</li>
      </ul>
    </>
  );
}
