let context = null;

/** Short synthesized key click; wrong keys sound lower. Created on first use. */
export function playKeySound(correct) {
  const AudioContext = window.AudioContext ?? window.webkitAudioContext;
  if (!AudioContext) return;
  context ??= new AudioContext();
  if (context.state === 'suspended') context.resume().catch(() => {});

  const now = context.currentTime;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = correct ? 'triangle' : 'square';
  oscillator.frequency.setValueAtTime(correct ? 620 : 170, now);
  oscillator.frequency.exponentialRampToValueAtTime(correct ? 320 : 110, now + 0.05);
  gain.gain.setValueAtTime(correct ? 0.09 : 0.05, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(now);
  oscillator.stop(now + 0.07);
}
