import { BOSS_DIFFICULTIES, decodeRace, encodeRace } from '@typemaster/engine';
import { RACE_WORD_LIST } from '@typemaster/content';
import { read, write } from './storage.js';

// Apart from the other storage, so that only the games load it.
const KEY = 'typemaster:games';
const count = (value) => (Number.isFinite(value) && value > 0 ? value : 0);

/** The best of each game on this device. `race` is the fastest run, which is the ghost to beat. */
export function loadGames() {
  const raw = read(KEY) ?? {};
  const names = Object.keys(BOSS_DIFFICULTIES);
  return {
    boss: {
      difficulty: names.includes(raw.boss?.difficulty) ? raw.boss.difficulty : 'normal',
      best: Object.fromEntries(names.map((name) => [name, count(raw.boss?.best?.[name])])),
    },
    race: typeof raw.race === 'string' ? decodeRace(raw.race, RACE_WORD_LIST) : null,
    memory: count(raw.memory),
  };
}

/** Changes one game's part, and returns everything. */
export function saveGame(name, value) {
  const games = { ...loadGames(), [name]: value };
  write(KEY, { ...games, race: games.race && encodeRace(games.race) });
  return games;
}
