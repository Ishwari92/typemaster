import { useCallback, useEffect, useState } from 'react';
import { loadSettings, saveSettings } from '../utils/storage.js';

export function useSettings() {
  const [settings, setSettings] = useState(loadSettings);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = settings.theme;
    // Colours the browser's own toolbar and an installed app's title bar.
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--bg').trim();
    saveSettings(settings);
  }, [settings]);

  const updateSetting = useCallback(
    (key, value) => setSettings((current) => ({ ...current, [key]: value })),
    [],
  );

  return [settings, updateSetting];
}
