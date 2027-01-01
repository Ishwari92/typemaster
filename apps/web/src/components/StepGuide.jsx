import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import Button from './Button.jsx';
import Shot from './Shot.jsx';

/** Pictures with a line on each, one at a time: { title, text, src, height, alt }. */
export default function StepGuide({ title, steps }) {
  const [at, setAt] = useState(0);
  const step = steps[at];
  return (
    <section aria-labelledby="guide-title" className="rounded-xl border border-line p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
        <h2 id="guide-title" className="text-lg font-semibold">{title}</h2>
        <ol className="-mx-2 flex" aria-label="Steps">
          {steps.map((item, i) => (
            <li key={item.title}>
              <button
                type="button"
                onClick={() => setAt(i)}
                aria-label={`Step ${i + 1}: ${item.title}`}
                aria-current={i === at ? 'step' : undefined}
                className="grid size-11 place-items-center"
              >
                <span className={`grid size-8 place-items-center rounded-full border text-sm font-semibold ${i === at ? 'border-accent bg-accent text-on-accent' : 'border-line text-muted'}`}>
                  {i + 1}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <div className="mt-3 grid items-center gap-5 md:grid-cols-[1.5fr_1fr]">
        {/* Every picture gets the same room, so the buttons stay where they are. */}
        <div className="grid aspect-[760/470] place-items-center">
          <Shot key={step.src} src={step.src} height={step.height} alt={step.alt} eager />
        </div>
        <div className="flex h-full flex-col justify-center">
          <div aria-live="polite" className="min-h-40 sm:min-h-32 md:min-h-52">
            <p className="text-sm text-muted">Step {at + 1} of {steps.length}</p>
            <h3 className="mt-1 text-xl font-bold">{step.title}</h3>
            <p className="mt-2 text-muted">{step.text}</p>
          </div>
          <div className="mt-4 flex gap-3">
            <Button icon={ArrowLeft} disabled={at === 0} onClick={() => setAt(at - 1)} className="disabled:opacity-40">Back</Button>
            <Button variant="primary" icon={ArrowRight} disabled={at === steps.length - 1} onClick={() => setAt(at + 1)} className="disabled:opacity-40">Next</Button>
          </div>
        </div>
      </div>
    </section>
  );
}
