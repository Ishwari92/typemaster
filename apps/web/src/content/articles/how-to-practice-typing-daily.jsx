import Shot from '../../components/Shot.jsx';
import exercises from '../../images/practice-exercises.webp';

export default function Content() {
  return (
    <>
      <p>
        Ten minutes every day beats an hour on Sunday. Typing is a movement skill, and movement is learned by repeating it often and
        resting in between. Here is a routine that fits in a coffee break.
      </p>
      <h2>The 10 minute routine</h2>
      <h3>Minutes 1 and 2: warm up</h3>
      <p>
        Type short, easy words at a relaxed pace. The <strong>Rhythm</strong> exercise on the{' '}
        <a href="/typing-practice">typing practice</a> page is made for this. Aim for an even beat, not speed.
      </p>
      <h3>Minutes 3 to 8: one weakness</h3>
      <p>
        Choose one thing and stay with it: a pair of letters you mix up, capitals, numbers or long words. Repeat a short exercise and
        try to make each run cleaner than the last. This is the part that makes you better, so do not skip it because it is the least
        fun.
      </p>
      <h3>Minutes 9 and 10: one measured test</h3>
      <p>
        Take a single <a href="/one-minute-typing-test">1 minute typing test</a>. Just one. Repeating it until the score looks good
        measures your luck, not your progress.
      </p>
      <Shot src={exercises} height={360} alt="The typing practice page, with its row of exercises marked">
        On the <a href="/typing-practice">typing practice</a> page, choose the exercise for today in this row (1).
      </Shot>
      <h2>A week of practice</h2>
      <div className="table">
        <table>
          <thead><tr><th scope="col">Day</th><th scope="col">Work on</th></tr></thead>
          <tbody>
            <tr><td>Monday</td><td>Your two weakest letters</td></tr>
            <tr><td>Tuesday</td><td>Capitals and punctuation</td></tr>
            <tr><td>Wednesday</td><td>Long words</td></tr>
            <tr><td>Thursday</td><td>Numbers</td></tr>
            <tr><td>Friday</td><td>Full sentences</td></tr>
            <tr><td>Saturday</td><td>A <a href="/five-minute-typing-test">5 minute test</a> for endurance</td></tr>
            <tr><td>Sunday</td><td>Rest, or anything you enjoy</td></tr>
          </tbody>
        </table>
      </div>
      <h2>Making it a habit</h2>
      <ul>
        <li><strong>Attach it to something you already do,</strong> such as the first coffee or opening your laptop.</li>
        <li><strong>Make it small enough for a bad day.</strong> One test of 15 seconds or more is enough to keep your streak on TypeMaster.</li>
        <li><strong>Missed a day? Carry on the next.</strong> One gap changes nothing. Do not make up for it with a long session.</li>
      </ul>
      <h2>Let your mistakes choose the words</h2>
      <p>
        Choose <strong>Weak keys</strong> on the <a href="/test">typing test</a> and the text is made of words with the letters
        you miss most, taken from your own results. One or two rounds before an ordinary test is enough.
      </p>
      <h2>Bring it into real work</h2>
      <p>
        Practice counts for more when it carries over. For your first message of the day, type with proper finger positions, even if it
        is slower. Fix the habit there, and all your other typing becomes practice too.
      </p>
      <h2>Checking your progress</h2>
      <p>
        Look at your <a href="/statistics">statistics</a> once a week, not after every test. Compare weekly averages. If speed has
        stalled but accuracy has gone up, you are still improving: speed tends to follow.
      </p>
      <p>If your hands or wrists hurt, stop and rest. If the pain comes back, talk to a doctor.</p>
    </>
  );
}
