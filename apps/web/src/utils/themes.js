/** Colours are in index.css. `base` is the free theme to fall back to. */
export const THEMES = {
  dark: { name: 'Dark', base: 'dark', level: 1 },
  light: { name: 'Light', base: 'light', level: 1 },
  ocean: { name: 'Ocean', base: 'dark', level: 3 },
  forest: { name: 'Forest', base: 'dark', level: 5 },
  lavender: { name: 'Lavender', base: 'light', level: 8 },
  dusk: { name: 'Dusk', base: 'dark', level: 12 },
};

export const isUnlocked = (theme, level) => level >= THEMES[theme].level;
