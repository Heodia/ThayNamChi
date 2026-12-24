/**
 * Bộ tổng hợp âm thanh huyền học nhẹ nhàng bằng Web Audio API:
 * mô phỏng tiếng chuông đồng / bát xoay ngũ cung êm dịu, không phụ thuộc tệp ngoài.
 */

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

// D minor / D major pentatonic gentle frequencies (Hz)
const SELECT_NOTES = [523.25, 587.33, 659.25, 783.99, 880.0];
let noteCursor = 0;

/**
 * Âm thanh nhẹ nhàng, thu hút khi người dùng chọn mục hoặc nhấn nút.
 */
export function playMysticSelect(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const baseFreq = SELECT_NOTES[noteCursor % SELECT_NOTES.length];
  noteCursor += 1;

  // Fundamental soft sine bell
  const osc1 = ctx.createOscillator();
  const gain1 = ctx.createGain();
  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(baseFreq, now);
  osc1.frequency.exponentialRampToValueAtTime(baseFreq * 0.996, now + 0.55);

  gain1.gain.setValueAtTime(0.0001, now);
  gain1.gain.linearRampToValueAtTime(0.065, now + 0.018);
  gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);

  // Delicate harmonic shimmer (2x overtone, much softer)
  const osc2 = ctx.createOscillator();
  const gain2 = ctx.createGain();
  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(baseFreq * 2, now);

  gain2.gain.setValueAtTime(0.0001, now);
  gain2.gain.linearRampToValueAtTime(0.018, now + 0.012);
  gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

  osc1.connect(gain1);
  gain1.connect(ctx.destination);
  osc2.connect(gain2);
  gain2.connect(ctx.destination);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + 0.62);
  osc2.stop(now + 0.38);
}

/**
 * Hợp âm chuông trầm ấm khi bước vào thế giới huyền học hoặc hoàn tất bước lớn.
 */
export function playMysticEnter(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const chord = [293.66, 440.0, 587.33]; // D4 - A4 - D5 open fifth resonance

  chord.forEach((freq, idx) => {
    const start = now + idx * 0.065;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.055 / (idx + 1) + 0.018, start + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.35);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 1.4);
  });
}
