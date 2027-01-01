import FingerMap from '../../components/lessons/FingerMap.jsx';
import Shot from '../../components/Shot.jsx';
import homeRow from '../../images/lesson-home-row.webp';
import nextKey from '../../images/lesson-next-key.webp';

export default function Content() {
  return (
    <>
      <p>
        Touch typing means typing without looking at the keys, because each finger has its own keys to look after. It feels slow for
        the first days. After that it stops needing your attention, which is the point.
      </p>
      <h2>Find the home row</h2>
      <p>
        Put your left fingers on A, S, D and F, and your right fingers on J, K, L and the semicolon key. Rest your thumbs on the space
        bar. The bumps on F and J let your index fingers find their place by touch. After every key, your fingers come back here.
      </p>
      <Shot src={homeRow} height={330} alt="The keyboard with A, S, D, F, J, K, L and semicolon in yellow. F and J are marked L and R.">
        The home row. L and R mark the keys for your left and right index finger.
      </Shot>
      <h2>Which finger presses which key</h2>
      <p>This is for the QWERTY layout used for US English. Other layouts move some letters, but the fingers keep their columns.</p>
      <FingerMap />
      <div className="table">
        <table>
          <thead><tr><th scope="col">Finger</th><th scope="col">Left hand</th><th scope="col">Right hand</th></tr></thead>
          <tbody>
            <tr><td>Index</td><td>R, F, V and T, G, B</td><td>U, J, M and Y, H, N</td></tr>
            <tr><td>Middle</td><td>E, D, C</td><td>I, K, comma</td></tr>
            <tr><td>Ring</td><td>W, S, X</td><td>O, L, period</td></tr>
            <tr><td>Little</td><td>Q, A, Z, Shift</td><td>P, semicolon, slash, Enter, Shift</td></tr>
            <tr><td>Thumb</td><td colSpan={2}>Space, with whichever thumb feels natural</td></tr>
          </tbody>
        </table>
      </div>
      <h2>What to learn first</h2>
      <ol>
        <li><strong>Home row.</strong> Type <code>asdf jkl;</code> until you no longer think about it. Then words: <em>sad, fall, ask, flask</em>.</li>
        <li><strong>E, I, R, U, T and O.</strong> With the home row, these cover a great many common words.</li>
        <li><strong>The rest of the top row,</strong> then the bottom row, which most people find hardest.</li>
        <li><strong>Capitals.</strong> Hold Shift with the opposite hand to the letter.</li>
        <li><strong>Punctuation and numbers,</strong> once letters feel automatic.</li>
      </ol>
      <p>
        The free <a href="/typing-lessons">typing lessons</a> follow this order. They add two keys at a time and show which finger to
        use.
      </p>
      <Shot src={nextKey} height={470} alt="A typing lesson with its text, the name of the finger and the next key marked 1, 2 and 3">
        In a lesson you see the text (1), the finger to use (2) and the key it presses (3).
      </Shot>
      <h2>How to sit</h2>
      <ul>
        <li>Feet flat, back supported, shoulders relaxed.</li>
        <li>Elbows at about the height of the keyboard.</li>
        <li>Wrists straight, not bent up, and not pressed on the edge of the desk.</li>
        <li>Screen straight ahead, so there is less temptation to look down.</li>
      </ul>
      <h2>Getting through the slow part</h2>
      <p>
        At first you will be slower than with your old method. Do not switch back and forth all day: set aside a short time for
        touch typing, then widen it. Many learners use it for practice in the first week, for short messages in the next, and for
        everything after that.
      </p>
      <p>
        When you do not know where a key is, resist looking at your hands. Glance at a picture of the keyboard beside your screen
        instead. That keeps your fingers searching from the home row.
      </p>
      <p>Ready to try? The <a href="/typing-test-for-beginners">typing test for beginners</a> uses short words and has no countdown.</p>
    </>
  );
}
