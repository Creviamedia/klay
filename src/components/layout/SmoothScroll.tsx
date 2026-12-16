import { useEffect } from 'react';
import 'lenis/dist/lenis.css';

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
    let instance: { destroy: () => void } | null = null;

    import('lenis')
      .then(({ default: Lenis }) => {
        if (destroyed) return;
        instance = new Lenis({
          autoRaf: true,
          lerp: 0.085,
          smoothWheel: true,
          wheelMultiplier: 0.95,
        });
      })
      .catch(() => {
        // Native scrolling remains active if dynamic import fails
      });

    return () => {
      destroyed = true;
      instance?.destroy();
    };
  }, [disabled]);

  return null;
}
