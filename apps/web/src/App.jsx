import { summarizeProgression } from '@typemaster/engine';
import { cloneElement, useCallback, useEffect, useMemo, useState } from 'react';
import ConsentNotice from './components/ConsentNotice.jsx';
import Footer from './components/Footer.jsx';
import Header from './components/Header.jsx';
import Settings from './components/Settings.jsx';
import Statistics from './components/Statistics.jsx';
import UpdateNotice from './components/UpdateNotice.jsx';
import Article from './pages/Article.jsx';
import Home from './pages/Home.jsx';
import Landing from './pages/Landing.jsx';
import Leaderboard from './pages/Leaderboard.jsx';
import Learn from './pages/Learn.jsx';
import Level from './pages/Level.jsx';
import NotFound from './pages/NotFound.jsx';
import TypingTest from './pages/TypingTest.jsx';
import { usePwa } from './hooks/usePwa.js';
import { useSettings } from './hooks/useSettings.js';
import { useHistory } from './hooks/useHistory.js';
import { useWeakSpots } from './hooks/useWeakSpots.js';
import { pageAt } from './site/pages.js';
import { contentOf, navigate, usePath } from './site/router.js';
import { trackConfigChange, trackThemeChanged, useAnalyticsConsent } from './utils/analytics.js';
import { loadConfig, saveConfig } from './utils/storage.js';
import { THEMES } from './utils/themes.js';

export default function App() {
  const path = usePath();
  const route = pageAt(path).name;
  const [settings, updateSetting] = useSettings();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [config, setConfig] = useState(loadConfig);
  const { history, addResult, clearHistory } = useHistory();
  const weakSpots = useWeakSpots(history);
  const { updateReady } = usePwa();
  const progression = useMemo(() => history && summarizeProgression(history), [history]);
  const level = progression?.level ?? null;
  const consent = useAnalyticsConsent();

  useEffect(() => window.replayEarlyClick?.(), []); // see index.html

  const changeSetting = (key, value) => {
    updateSetting(key, value);
    if (key === 'theme' && value !== settings.theme) trackThemeChanged(value);
  };
  const setTheme = (theme) => changeSetting('theme', theme);

  // Levels come from the history, so without it the unlocked themes go too.
  const clearProgress = () => {
    clearHistory();
    updateSetting('theme', THEMES[settings.theme].base);
  };

  const changeConfig = useCallback((next) => {
    setConfig(next);
    saveConfig(next);
  }, []);

  const startTest = (change) => {
    trackConfigChange(config, { ...config, ...change });
    changeConfig({ ...config, ...change });
  };

  // These pages are empty until the history has loaded. A footer shown before would jump.
  const waiting = !history && ['leaderboard', 'statistics', 'level'].includes(route);
  const testProps = {
    settings,
    history: history ?? [],
    weakSpots,
    onComplete: addResult,
    paused: settingsOpen,
  };

  return (
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-5 sm:px-8">
      <Header
        path={path}
        level={level}
        theme={settings.theme}
        onThemeChange={setTheme}
        onOpenSettings={() => setSettingsOpen(true)}
      />
      <main className="flex flex-1 flex-col py-8 sm:py-12">
        {route === 'home' && (
          <Home
            history={history ?? []}
            onStart={startTest}
          />
        )}
        {route === 'test' && (
          <TypingTest config={config} onConfigChange={changeConfig} {...testProps} />
        )}
        {route === 'landing' && <Landing key={path} path={path} {...testProps} />}
        {['game', 'lessons', 'privacy'].includes(route) && contentOf(path)}
        {route === 'daily' && contentOf(path) && cloneElement(contentOf(path), testProps)}
        {route === 'article' && <Article path={path} />}
        {route === 'learn' && <Learn />}
        {route === 'notFound' && <NotFound />}
        {route === 'leaderboard' && history && <Leaderboard history={history} />}
        {route === 'statistics' && history && (
          <Statistics
            history={history}
            weakSpots={weakSpots}
            onPractice={() => {
              startTest({ mode: 'weak' });
              navigate('/test');
            }}
            onClear={clearProgress}
          />
        )}
        {route === 'level' && history && (
          <Level history={history} progression={progression} theme={settings.theme} onThemeChange={setTheme} />
        )}
      </main>
      {route !== 'test' && !waiting && <Footer />}
      {updateReady && route !== 'test' && <UpdateNotice />}
      {consent === 'unasked' && route !== 'test' && <ConsentNotice />}
      <Settings
        open={settingsOpen}
        settings={settings}
        level={level ?? 1}
        onChange={changeSetting}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}
