import confetti from 'canvas-confetti';

export function fireConfetti() {
  try {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#0d9488', '#0284c7', '#f59e0b', '#10b981', '#6366f1'],
    });
  } catch (e) {
    console.warn('Confetti animation failed:', e);
  }
}
