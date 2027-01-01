import { Check, Play } from 'lucide-react';
import { COURSE_UNITS, LESSONS } from '@typemaster/content';
import { LESSON_PASS } from '@typemaster/engine';
import { formatAccuracy } from '../../utils/format.js';
import Button from '../Button.jsx';

const passed = (result) => result?.accuracy >= LESSON_PASS;

function LessonRow({ lesson, result, onOpen }) {
  return (
    <li className="border-t border-line">
      <button type="button" onClick={() => onOpen(lesson)} className="group flex min-h-12 w-full items-center gap-4 py-2 text-left">
        <span className="w-6 font-mono text-sm text-muted tabular-nums">{lesson.number}</span>
        <span className="flex-1 font-medium transition-colors group-hover:text-accent">{lesson.title}</span>
        {result && (
          <span className="text-sm text-muted tabular-nums">
            {formatAccuracy(result.accuracy)}, {Math.round(result.wpm)} WPM
          </span>
        )}
        <span className="w-5">{passed(result) && <Check size={18} className="text-correct" role="img" aria-label="Passed" />}</span>
      </button>
    </li>
  );
}

/** Every lesson, with the best result for each. Any of them can be opened. `guide` goes between the start button and the list. */
export default function CourseList({ results, onOpen, guide }) {
  const done = LESSONS.filter(({ id }) => passed(results[id])).length;
  const next = LESSONS.find(({ id }) => !passed(results[id]));
  return (
    <>
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
        {next && (
          <Button variant="primary" icon={Play} onClick={() => onOpen(next)}>
            {done === 0 ? 'Start' : 'Continue with'} lesson {next.number}: {next.title}
          </Button>
        )}
        <p className="text-muted">
          {done === LESSONS.length ? 'You have passed every lesson.' : `${done} of ${LESSONS.length} passed`}
        </p>
      </div>
      <div className="mt-8">{guide}</div>
      <div className="mt-10 grid items-start gap-x-12 gap-y-10 md:grid-cols-2">
        {COURSE_UNITS.map((unit) => (
          <section key={unit}>
            <h2 className="mb-3 text-lg font-semibold">{unit}</h2>
            <ol>
              {LESSONS.filter((lesson) => lesson.unit === unit).map((lesson) => (
                <LessonRow key={lesson.id} lesson={lesson} result={results[lesson.id]} onOpen={onOpen} />
              ))}
            </ol>
          </section>
        ))}
      </div>
    </>
  );
}
