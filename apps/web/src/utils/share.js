import { describeConfig, formatAccuracy } from './format.js';

export const SHARE_MESSAGES = {
  shared: 'Result shared.',
  copied: 'Result copied to your clipboard.',
  failed: 'Your browser blocked copying. Check its clipboard permission and try again.',
  cancelled: '',
};

const describe = (result) =>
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
export async function shareText(text, title) {
  if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share({ title, text });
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

export const shareResult = (result) => shareText(describe(result), 'TypeMaster result');
