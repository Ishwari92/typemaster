import { useState } from 'react';
import { LESSONS } from '@typemaster/content';
import Breadcrumbs from '../../components/Breadcrumbs.jsx';
import PageLinks from '../../components/PageLinks.jsx';
import CourseList from '../../components/lessons/CourseList.jsx';
import Lesson from '../../components/lessons/Lesson.jsx';
import StepGuide from '../../components/StepGuide.jsx';
import choose from '../../images/lesson-choose.webp';
import homeRow from '../../images/lesson-home-row.webp';
import nextKey from '../../images/lesson-next-key.webp';
import pass from '../../images/lesson-pass.webp';
import { PAGES } from '../../site/pages.js';
import { loadLessons, saveLesson } from '../../utils/lessonStorage.js';

const PATH = '/typing-lessons';

const STEPS = [
  {
    title: 'Choose a lesson',
    text: 'Press the yellow button (1) to start where you left off, or open any lesson in the list (2).',
    src: choose, height: 470, alt: 'The lessons page, with the start button and the list of lessons marked',
  },
  {
    title: 'Place your fingers',
    text: 'Left hand on A, S, D and F. Right hand on J, K, L and ;. Feel for the small bumps on F and J: your index fingers go there.',
    src: homeRow, height: 330, alt: 'The keyboard with the eight home keys in yellow, and F and J marked for the left and right index finger',
  },
  {
    title: 'Follow the yellow key',
    text: 'The yellow letter in the text (1) is next. The line below the text names the finger (2), and the keyboard shows where the key is (3).',
    src: nextKey, height: 470, alt: 'A lesson, with the text, the name of the finger and the next key marked',
  },
  {
    title: 'Pass and go on',
    text: 'With 90% accuracy you pass, and Next lesson (1) takes you on. If not, repeat it a little slower.',
    src: pass, height: 400, alt: 'The result of a passed lesson, with the button for the next lesson marked',
  },
];

export default function TypingLessons() {
  const [results, setResults] = useState(loadLessons);
  const [open, setOpen] = useState(null);

  if (open) {
    const next = LESSONS[open.number]; // numbers start at 1
    return (
      <Lesson
        key={open.id}
        lesson={open}
        previous={LESSONS[open.number - 2]}
        next={next}
        onFinish={(result) => setResults(saveLesson(open.id, result))}
        onOpen={setOpen}
        onClose={() => setOpen(null)}
      />
    );
  }

  return (
    <>
      <Breadcrumbs path={PATH} />
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-balance sm:text-4xl">{PAGES[PATH].heading}</h1>
      <p className="mt-3 max-w-prose text-lg text-muted">
        Learn to type without looking, two keys at a time. Each lesson takes a few minutes and shows which finger to use.
      </p>
      <CourseList results={results} onOpen={setOpen} guide={<StepGuide title="How to use the lessons" steps={STEPS} />} />
      <div className="prose mt-16">
        <h2>How a lesson works</h2>
        <ul>
          <li>The picture of the keyboard shows the next key, and the line above it names the finger.</li>
          <li>A wrong key doesn't move you on. Press the right one and continue.</li>
          <li>You pass with 90% accuracy. Speed is shown, but it doesn't count.</li>
          <li>The text is different each time, and only uses keys you have already met.</li>
        </ul>
        <h2>Getting the most from it</h2>
        <p>
          Look at the screen, not at your hands. If you lose your place, feel for the bumps on F and J. One or two lessons a day is
          plenty, and it helps to repeat yesterday's lesson before starting a new one.
        </p>
        <p>
          The course is for the US QWERTY keyboard. On other layouts some letters and most punctuation marks sit elsewhere, so the
          picture won't match your keys there.
        </p>
        <p>
          Know some of it already? Every lesson is open, so start where it gets hard. <a href="/learn/touch-typing-for-beginners">Touch
          typing for beginners</a> explains posture and the home row.
        </p>
        <p>
          Your lesson results are saved in this browser. They don't count towards your statistics or level, because single keys
          aren't comparable with real text.
        </p>
      </div>
      <section className="mt-14">
        <h2 className="mb-5 text-lg font-semibold">Related</h2>
        <PageLinks paths={PAGES[PATH].related} />
      </section>
    </>
  );
}
