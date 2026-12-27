import { summarizeProgression } from '@typemaster/engine';
import { useCallback, useMemo, useState } from 'react';
import Header from './components/Header.jsx';
import Settings from './components/Settings.jsx';
import Statistics from './components/Statistics.jsx';
import UpdateNotice from './components/UpdateNotice.jsx';
import Home from './pages/Home.jsx';
import Leaderboard from './pages/Leaderboard.jsx';
import Level from './pages/Level.jsx';
import TypingTest from './pages/TypingTest.jsx';
import { usePwa } from './hooks/usePwa.js';
import { useRoute } from './hooks/useRoute.js';
import { useSettings } from './hooks/useSettings.js';
import { useHistory } from './hooks/useHistory.js';
import { loadConfig, saveConfig } from './utils/storage.js';
import { THEMES } from './utils/themes.js';

export default function App() {
  const route = useRoute();
  const [settings, updateSetting] = useSettings();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [config, setConfig] = useState(loadConfig);
  const { history, addResult, clearHistory } = useHistory();
  const { updateReady } = usePwa();
  const progression = useMemo(() => history && summarizeProgression(history), [history]);
  const level = progression?.level ?? null;
  const setTheme = (theme) => updateSetting('theme', theme);

  // Levels come from the history, so without it the unlocked themes go too.
  const clearProgress = () => {
    clearHistory();
    setTheme(THEMES[settings.theme].base);
  };

  const changeConfig = useCallback((next) => {
    setConfig(next);
    saveConfig(next);
  }, []);

  return (
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-5 sm:px-8">
      <Header
        route={route}
        level={level}
        theme={settings.theme}
        onThemeChange={setTheme}
        onOpenSettings={() => setSettingsOpen(true)}
      />
      <main className="flex flex-1 flex-col py-8 sm:py-12">
        {route === 'home' && history && <Home history={history} config={config} onConfigChange={changeConfig} />}
        {route === 'test' && (
          <TypingTest
            config={config}
            onConfigChange={changeConfig}
            settings={settings}
            history={history ?? []}
            onComplete={addResult}
            paused={settingsOpen}
          />
        )}
        {route === 'leaderboard' && history && <Leaderboard history={history} />}
        {route === 'statistics' && history && (
          <Statistics history={history} onClear={clearProgress} />
        )}
        {route === 'level' && history && (
          <Level history={history} progression={progression} theme={settings.theme} onThemeChange={setTheme} />
        )}
      </main>
      {updateReady && route !== 'test' && <UpdateNotice />}
      <Settings
        open={settingsOpen}
        settings={settings}
        level={level ?? 1}
        onChange={updateSetting}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}
