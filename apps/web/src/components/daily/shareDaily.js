import { formatAccuracy } from '../../utils/format.js';

const SQUARES = ['🟩', '🟨', '🟥'];

/** The result without giving the text away. */
export function dailyShareText({ day, wpm, accuracy, grid, streak, url }) {
  return [
    `TypeMaster Daily #${day}`,
    grid.map((level) => SQUARES[level]).join(''),
    `${Math.round(wpm)} WPM, ${formatAccuracy(accuracy)} accuracy`,
    streak > 1 && `🔥 ${streak}-day streak`,
    `Can you beat me? ${url}`,
  ]
    .filter(Boolean)
    .join('\n');
}
