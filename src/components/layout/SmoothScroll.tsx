import { useEffect } from 'react';
import 'lenis/dist/lenis.css';

interface LenisLike {
  scrollTo: (target: number | string | HTMLElement, opts?: { immediate?: boolean }) => void;
  destroy: () => void;
}

let activeLenis: LenisLike | null = null;

/**
 * Scrolls immediately or smoothly via the active Lenis instance when present,
 * falling back cleanly to native scrolling when disabled or before mount.
 */
export function scrollPageWithLenis(
  target: number | HTMLElement,
  opts: { immediate?: boolean } = {}
) {
  if (activeLenis) {
    activeLenis.scrollTo(target, opts);
    return;
  }
  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: opts.immediate ? 'auto' : 'smooth' });
  } else {
    target.scrollIntoView({ behavior: opts.immediate ? 'auto' : 'smooth' });
  }
}

/**
 * Enables buttery inertial scrolling across public marketing pages via Lenis.
 * Loaded dynamically after mount so SSR prerender and initial JS stay untouched.
 * Disabled on `/admin` and when `prefers-reduced-motion: reduce` is active.
 */
export function SmoothScroll({ disabled = false }: { disabled?: boolean }) {
  useEffect(() => {
    if (disabled || typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    let destroyed = false;
    let instance: LenisLike | null = null;

    import('lenis')
      .then(({ default: Lenis }) => {
        if (destroyed) return;
        instance = new Lenis({
          autoRaf: true,
          lerp: 0.085,
          smoothWheel: true,
          wheelMultiplier: 0.95,
          anchors: true,
        });
        activeLenis = instance;
      })
      .catch(() => {
        // Native scrolling remains active if dynamic import fails
      });

    return () => {
      destroyed = true;
      if (activeLenis === instance) activeLenis = null;
      instance?.destroy();
    };
  }, [disabled]);

  return null;
}
