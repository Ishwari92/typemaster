import { useState } from 'react';
import { LESSONS } from '@typemaster/content';
import Breadcrumbs from '../../components/Breadcrumbs.jsx';
import PageLinks from '../../components/PageLinks.jsx';
import CourseList from '../../components/lessons/CourseList.jsx';
import Lesson from '../../components/lessons/Lesson.jsx';
import { PAGES } from '../../site/pages.js';
import { loadLessons, saveLesson } from '../../utils/lessonStorage.js';

const PATH = '/typing-lessons';

export default function TypingLessons() {
  const [results, setResults] = useState(loadLessons);
  const [open, setOpen] = useState(null);

  if (open) {
    const next = LESSONS[open.number]; // numbers start at 1
    return (
      <Lesson
        key={open.id}
        lesson={open}
        next={next}
        onFinish={(result) => setResults(saveLesson(open.id, result))}
        onNext={() => setOpen(next)}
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
      <CourseList results={results} onOpen={setOpen} />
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
