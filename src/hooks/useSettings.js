import { useCallback, useEffect, useState } from 'react';
import { loadSettings, saveSettings } from '../utils/storage.js';

export function useSettings() {
  const [settings, setSettings] = useState(loadSettings);

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
    saveSettings(settings);
  }, [settings]);

  const updateSetting = useCallback(
    (key, value) => setSettings((current) => ({ ...current, [key]: value })),
    [],
  );

  return [settings, updateSetting];
}
