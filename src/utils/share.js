import { describeConfig, formatAccuracy } from './calculations.js';

const shareText = (result) =>
  `I typed ${Math.round(result.wpm)} WPM with ${formatAccuracy(result.accuracy)} accuracy on TypeMaster (${describeConfig(result.config)}).`;

function legacyCopy(text) {
  // navigator.clipboard needs HTTPS or localhost; this covers plain-HTTP LAN use.
  const area = document.createElement('textarea');
  area.value = text;
  area.style.cssText = 'position:fixed;top:0;opacity:0';
  document.body.append(area);
  area.select();
  const copied = document.execCommand('copy');
  area.remove();
  return copied;
}

/** Native share sheet on touch devices, clipboard elsewhere. */
export async function shareResult(result) {
  const text = shareText(result);
  if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share({ title: 'TypeMaster result', text });
      return 'shared';
    } catch (error) {
      if (error.name === 'AbortError') return 'cancelled';
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    return 'copied';
  } catch {
    return legacyCopy(text) ? 'copied' : 'failed';
  }
}
