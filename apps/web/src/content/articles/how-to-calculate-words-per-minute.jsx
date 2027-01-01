import Shot from '../../components/Shot.jsx';
import result from '../../images/test-result.webp';

export default function Content() {
  return (
    <>
      <p>The basic formula is short:</p>
      <pre><code>WPM = (characters typed / 5) / minutes</code></pre>
      <p>
        The rest is about which characters you count. That is also why two sites can give you two different scores for the same
        typing.
      </p>
      <h2>Why a word is five characters</h2>
      <p>
        Real words vary too much. If each counted as one, typing "a cat sat" would look three times as fast as "extraordinary",
        though it has fewer characters. Counting every five characters as a word, spaces included, makes any two texts comparable.
      </p>
      <h2>A worked example</h2>
      <p>You type for one minute. At the end, 250 characters are correct, and you pressed 10 wrong keys along the way.</p>
      <ul>
        <li><strong>Net WPM:</strong> 250 / 5 / 1 = 50 WPM</li>
        <li><strong>Raw WPM:</strong> (250 + 10) / 5 / 1 = 52 WPM</li>
        <li><strong>Accuracy:</strong> 250 / 260 × 100 = 96.2 percent</li>
      </ul>
      <h3>When the test is not one minute long</h3>
      <p>Turn the time into minutes first. For 125 correct characters in 30 seconds:</p>
      <pre><code>125 / 5 / 0.5 = 50 WPM</code></pre>
      <p>And for 1,300 correct characters in five minutes:</p>
      <pre><code>1300 / 5 / 5 = 52 WPM</code></pre>
      <h2>Net and raw WPM</h2>
      <p>
        <strong>Raw WPM</strong> counts everything you typed. It shows how fast your fingers move. <strong>Net WPM</strong> takes
        mistakes into account, so it is closer to useful speed. When someone gives a single figure, it should be net.
      </p>
      <Shot src={result} height={430} alt="A test result with net WPM, raw WPM and accuracy marked 1, 2 and 3">
        In your result: net WPM (1), raw WPM (2) and accuracy (3). The closer 1 and 2 are, the fewer mistakes you made.
      </Shot>
      <h2>Why sites disagree</h2>
      <ul>
        <li>
          <strong>Penalties.</strong> An older method takes one whole word off for each uncorrected error, per minute. With 260
          characters typed and 10 errors left in, that gives 52 − 10 = 42 WPM, against 50 from counting correct characters.
        </li>
        <li><strong>Corrected mistakes.</strong> Some tests ignore them for accuracy. Others count every wrong key.</li>
        <li><strong>The text.</strong> Common short words are quicker than sentences with punctuation.</li>
        <li><strong>The clock.</strong> Some start it when the page is ready, others at your first key.</li>
      </ul>
      <h2>How TypeMaster counts</h2>
      <p>
        The clock starts at your first keystroke. WPM uses the characters that are correct in the text as it stands, so deleting one
        removes its credit. Accuracy counts every wrong keystroke, corrected or not. You can check the sums yourself: every result
        shows correct, incorrect and total characters, and the duration.
      </p>
      <p>Take a <a href="/one-minute-typing-test">1 minute typing test</a> and try the formula on your own result.</p>
    </>
  );
}
