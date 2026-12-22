/**
 * Mouse-driven card effects, run by one passive listener for the whole page:
 * - every `.card` gets --mx / --my (pointer position) for the spotlight and glowing border in styles.css;
 * - every `.tilt` card also gets --rx / --ry for a slight 3D tilt.
 * Only for a real mouse or pen (no touch), and not when the visitor prefers reduced motion
 * (the spotlight still follows; the tilt does not).
 */
const MAX_TILT = 5; // degrees

export function startPointerFx(): () => void {
  if (typeof window === 'undefined' || !matchMedia('(hover: hover) and (pointer: fine)').matches) return () => {};
  const tiltAllowed = !matchMedia('(prefers-reduced-motion: reduce)').matches;

  let current: HTMLElement | null = null;
  let x = 0, y = 0, frame = 0;

  const reset = (el: HTMLElement) => {
    el.style.removeProperty('--rx');
    el.style.removeProperty('--ry');
  };

  const paint = () => {
    frame = 0;
    if (!current) return;
    const r = current.getBoundingClientRect();
    const px = (x - r.left) / r.width, py = (y - r.top) / r.height;
    current.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    current.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
    if (tiltAllowed && current.classList.contains('tilt')) {
      current.style.setProperty('--rx', `${((0.5 - py) * MAX_TILT * 2).toFixed(2)}deg`);
      current.style.setProperty('--ry', `${((px - 0.5) * MAX_TILT * 2).toFixed(2)}deg`);
    }
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    const card = (e.target as Element | null)?.closest?.<HTMLElement>('.card') ?? null;
    if (card !== current) {
      if (current) reset(current);
      current = card;
    }
    if (!current) return;
    x = e.clientX; y = e.clientY;
    frame ||= requestAnimationFrame(paint);
  };

  const onLeave = () => { if (current) reset(current); current = null; };

  document.addEventListener('pointermove', onMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', onLeave);
  return () => {
    document.removeEventListener('pointermove', onMove);
    document.documentElement.removeEventListener('pointerleave', onLeave);
    cancelAnimationFrame(frame);
  };
}
