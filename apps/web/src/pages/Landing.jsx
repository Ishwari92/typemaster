import { useState } from 'react';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import Option from '../components/Option.jsx';
import PageLinks from '../components/PageLinks.jsx';
import { PAGES } from '../site/pages.js';
import { contentOf } from '../site/router.js';
import { trackConfigChange } from '../utils/analytics.js';
import { DEFAULT_CONFIG } from '../utils/storage.js';
import TypingTest from './TypingTest.jsx';

const complete = (config) => ({ ...DEFAULT_CONFIG, ...config });

/** A public page with a test set up for its subject. Choices here leave the main test's setup alone. */
export default function Landing({ path, ...testProps }) {
  const page = PAGES[path];
  const [config, setConfig] = useState(() => complete(page.config));
  const [preset, setPreset] = useState({ index: 0, run: 0 });
  const content = contentOf(path);

  const choose = (index) => {
    const next = complete(page.presets[index].config);
    trackConfigChange(config, next);
    setConfig(next);
    setPreset(({ run }) => ({ index, run: run + 1 }));
  };
  const change = (next) => {
    setConfig(next);
    setPreset(({ run }) => ({ index: null, run })); // no longer exactly a preset
  };

  return (
    <>
      <Breadcrumbs path={path} />
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-balance sm:text-4xl">{page.heading}</h1>
      <p className="mt-3 max-w-prose text-lg text-muted">{page.intro}</p>
      {page.presets && (
        <div role="group" aria-label="Exercises" className="mt-4 -ml-2 flex flex-wrap gap-x-2">
          {page.presets.map(({ label }, i) => (
            <Option key={label} active={preset.index === i} onClick={() => choose(i)}>{label}</Option>
          ))}
        </div>
      )}
      <div className="mt-8 mb-16">
        <TypingTest key={preset.run} embedded config={config} onConfigChange={change} {...testProps} />
      </div>
      {content && <div className="prose">{content}</div>}
      <section className="mt-14">
        <h2 className="mb-5 text-lg font-semibold">Related</h2>
        <PageLinks paths={page.related} />
      </section>
    </>
  );
}
