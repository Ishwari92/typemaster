import Shot from '../../components/Shot.jsx';
import setup from '../../images/test-setup.webp';

export default function Content() {
  return (
    <>
      <p>
        A good WPM score is one that keeps up with your thinking. For most everyday writing, somewhere around 40 to 60 WPM with few
        mistakes does that. Whether you need more depends on what you type.
      </p>
      <h2>What each speed means in practice</h2>
      <p>
        One "word" in WPM is five characters, so a 500-word email of average length is about 2,500 characters. This is how long it
        takes simply to type it, without stopping to think:
      </p>
      <div className="table">
        <table>
          <thead><tr><th scope="col">Speed</th><th scope="col">Characters a minute</th><th scope="col">Time for 500 words</th></tr></thead>
          <tbody>
            <tr><td>20 WPM</td><td>100</td><td>25 minutes</td></tr>
            <tr><td>30 WPM</td><td>150</td><td>About 17 minutes</td></tr>
            <tr><td>40 WPM</td><td>200</td><td>12 and a half minutes</td></tr>
            <tr><td>60 WPM</td><td>300</td><td>About 8 minutes</td></tr>
            <tr><td>80 WPM</td><td>400</td><td>About 6 minutes</td></tr>
            <tr><td>100 WPM</td><td>500</td><td>5 minutes</td></tr>
          </tbody>
        </table>
      </div>
      <p>
        Notice how the savings shrink. Going from 20 to 40 WPM saves over 12 minutes on that email. Going from 80 to 100 saves
        about one. If you type slowly now, practice pays off quickly. If you are already fast, comfort and accuracy matter more.
      </p>
      <h2>A rough guide</h2>
      <p>These bands are our own rule of thumb, not an official scale:</p>
      <ul>
        <li><strong>Under 30 WPM:</strong> you are probably still searching for keys. <a href="/learn/touch-typing-for-beginners">Learning finger positions</a> will help most.</li>
        <li><strong>30 to 50 WPM:</strong> fine for email, forms and schoolwork.</li>
        <li><strong>50 to 80 WPM:</strong> comfortable for writing all day.</li>
        <li><strong>Over 80 WPM:</strong> fast. Typing is unlikely to be what holds you up.</li>
      </ul>
      <h2>WPM means little without accuracy</h2>
      <p>
        Someone who types 70 WPM at 90 percent accuracy spends much of their time correcting. At 60 WPM and 98 percent they would
        often finish sooner, and less tired. Always read the two numbers together.
      </p>
      <h2>Why your score changes from test to test</h2>
      <p>
        Length, words, punctuation, keyboard and time of day all move the number. A 15-second test of short words can be far above
        your score on five minutes of real sentences. Neither is wrong. They measure different things, so compare a result only with
        others from the same kind of test.
      </p>
      <Shot src={setup} height={440} alt="The typing test with its options for time, words, text, language and difficulty">
        To compare scores fairly, keep these options the same each time.
      </Shot>
      <h2>Setting your own target</h2>
      <ol>
        <li>Take a <a href="/one-minute-typing-test">1 minute typing test</a> three times and note the middle score.</li>
        <li>If a job or course asks for a speed, check how it is tested: length, text, and how mistakes are counted.</li>
        <li>Otherwise aim for 5 WPM more than today, with the same accuracy or better. Then set the next target.</li>
      </ol>
    </>
  );
}
