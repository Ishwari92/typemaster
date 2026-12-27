import { useCallback, useState } from 'react';
import Header from './components/Header.jsx';
import Settings from './components/Settings.jsx';
import Statistics from './components/Statistics.jsx';
import Home from './pages/Home.jsx';
import Leaderboard from './pages/Leaderboard.jsx';
import TypingTest from './pages/TypingTest.jsx';
import { useRoute } from './hooks/useRoute.js';
import { useSettings } from './hooks/useSettings.js';
import {
  addResult, clearHistory, loadConfig, loadHistory, saveConfig,
} from './utils/storage.js';

export default function App() {
  const route = useRoute();
  const [settings, updateSetting] = useSettings();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [config, setConfig] = useState(loadConfig);
  const [history, setHistory] = useState(loadHistory);

  const changeConfig = useCallback((next) => {
    setConfig(next);
    saveConfig(next);
  }, []);
  const completeTest = useCallback((result) => setHistory(addResult(result)), []);

  return (
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-5 sm:px-8">
      <Header
        route={route}
        theme={settings.theme}
        onThemeChange={(theme) => updateSetting('theme', theme)}
        onOpenSettings={() => setSettingsOpen(true)}
      />
      <main className="flex flex-1 flex-col py-8 sm:py-12">
        {route === 'home' && <Home history={history} config={config} onConfigChange={changeConfig} />}
        {route === 'test' && (
          <TypingTest
            config={config}
            onConfigChange={changeConfig}
            settings={settings}
            history={history}
            onComplete={completeTest}
            paused={settingsOpen}
          />
        )}
        {route === 'leaderboard' && <Leaderboard history={history} />}
        {route === 'statistics' && (
          <Statistics history={history} onClear={() => setHistory(clearHistory())} />
        )}
      </main>
      <Settings
        open={settingsOpen}
        settings={settings}
        onChange={updateSetting}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}
