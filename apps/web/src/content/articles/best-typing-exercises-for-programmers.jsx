import Shot from '../../components/Shot.jsx';
import code from '../../images/code-test.webp';

export default function Content() {
  return (
    <>
      <p>
        Typing code is its own skill. Letters are the easy part. What breaks your flow is a curly brace, an arrow or an underscore you
        have to look for. These exercises target exactly those.
      </p>
      <p>
        To use a drill, copy it, open the <a href="/coding-typing-test">coding typing test</a>, choose <strong>Custom</strong> and paste
        it in. Type each one slowly until you make no mistakes, then speed up.
      </p>
      <h2>1. Bracket pairs</h2>
      <p>Open and close each pair before filling it, so that the two keys become one movement.</p>
      <pre><code>{`() [] {} <> () {} [] <>
      (a) [b] {c} <d> (a) [b]
      fn(x) arr[i] {key} <div>
      f(g(x)) a[b[0]] {{}} [[]]`}</code></pre>
      <h2>2. Operators</h2>
      <p>These mix the top row, Shift and the right little finger, which has the longest reaches.</p>
      <pre><code>{`a === b; a !== b; a >= b; a <= b;
      x += 1; x -= 1; x *= 2; x /= 2;
      a && b || !c ? d : e;
      (x) => x + 1; () => {};`}</code></pre>
      <h2>3. Naming styles</h2>
      <p>Names are most of what you type. Practice switching between styles without slowing down in the middle.</p>
      <pre><code>{`userName getUserName isUserActive
      user_name get_user_name is_user_active
      UserName HttpClient OrderService
      MAX_RETRIES API_BASE_URL user-name`}</code></pre>
      <h2>4. Quotes and strings</h2>
      <pre><code>{`"name": "value", 'a', 'b', "c"
      \`Hello, \${name}!\` "it's" 'say "hi"'
      print("total:", total) f"{count} items"`}</code></pre>
      <h2>5. Whole snippets</h2>
      <p>
        Once symbols feel familiar, type complete code. The <a href="/coding-typing-test">coding typing test</a> has snippets in
        JavaScript, Python, Java and SQL. Press Enter at the end of each line, as in your editor. Repeat the same language for a few
        days before you switch.
      </p>
      <Shot src={code} height={470} alt="A JavaScript snippet in the coding typing test">
        The <a href="/coding-typing-test">coding typing test</a>. Press Enter at each arrow, and the next line is indented for you.
      </Shot>
      <h2>6. Your own code</h2>
      <p>
        The best material is what you write every day. Paste in a function from your own project (it stays in your browser) and type it
        twice. You will meet the names and patterns you really use. Leave out anything confidential, as you would anywhere else.
      </p>
      <h2>How to fit them in</h2>
      <ol>
        <li>Pick one drill, not all six. Choose the one with the symbol you last had to look for.</li>
        <li>Give it five minutes a day for a week.</li>
        <li>Then test yourself on a full snippet and see whether your accuracy on symbols has improved.</li>
      </ol>
      <p>
        Learning your editor's shortcuts will save time as well. But autocomplete cannot fix hesitation on the keys you press all day,
        and that is what these drills are for.
      </p>
    </>
  );
}
