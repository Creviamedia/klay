import React, { useEffect, useRef, useState } from 'react';
import { ROUTES } from '@/lib/routes';

const TRANSITION_DURATION_MS = 520;
const FADE_DURATION_MS = 280;

/**
 * Compact shared visual layer for route transitions & lazy-chunk loading:
 * - Desktop (`md:` and up): full-viewport architectural ghost wireframe loader
 * - Mobile (`< md`): compact centered mini Dubai skyline loader card
 * Always `pointer-events-none` so user taps and scrolling are never blocked.
 */
export function RouteLoaderVisual({ exiting = false }: { exiting?: boolean }) {
  return (
    <div
      role="status"
      aria-label="Loading page"
      style={{
        willChange: 'opacity',
        transition: `opacity ${FADE_DURATION_MS}ms cubic-bezier(0.37, 0, 0.63, 1)`,
      }}
      className={`fixed inset-0 z-[85] pointer-events-none ${exiting ? 'opacity-0' : 'opacity-100'}`}
    >
      {/* DESKTOP: Architectural Ghost Skeleton Overlay */}
      <div className="hidden md:flex h-full w-full flex-col justify-between bg-[#061626]/75 backdrop-blur-sm px-12 py-16">
        <div className="mx-auto w-full max-w-6xl space-y-8 animate-pulse">
          <div className="h-3 w-36 rounded-full bg-[#22C55E]/30" />
          <div className="space-y-3">
            <div className="h-10 w-2/3 rounded-lg bg-white/10" />
            <div className="h-10 w-1/2 rounded-lg bg-white/10" />
          </div>
          <div className="h-4 w-96 rounded bg-white/5" />
          <div className="grid grid-cols-3 gap-6 pt-8">
            <div className="h-44 rounded-xl border border-white/10 bg-white/[0.04]" />
            <div className="h-44 rounded-xl border border-white/10 bg-white/[0.04]" />
            <div className="h-44 rounded-xl border border-white/10 bg-white/[0.04]" />
          </div>
        </div>
        <div className="mx-auto h-[2px] w-48 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-full origin-left bg-[#22C55E] animate-[klayGhostBar_520ms_cubic-bezier(0.37,0,0.63,1)_forwards]" />
        </div>
      </div>

      {/* MOBILE: Compact Centered Mini Main Dubai Skyline Loader */}
      <div className="flex md:hidden h-full w-full items-center justify-center px-6">
        <div className="w-64 rounded-2xl border border-white/15 bg-[#061626]/95 px-5 py-4 shadow-[0_20px_50px_rgba(0,0,0,0.55)] backdrop-blur-md">
          <p className="text-center font-mono text-[9px] tracking-[0.24em] uppercase text-[#22C55E] mb-2">
            INCORPORATING IN DUBAI
          </p>
          <svg
            viewBox="0 0 1440 360"
            className="w-full h-16 block"
            preserveAspectRatio="xMidYMax meet"
            aria-hidden="true"
          >
            <path
              d="M 16 346 L 1424 346"
              fill="none"
              stroke="rgba(251,251,251,0.3)"
              strokeWidth="4"
            />
            <path
              d="M 64 346 L 64 268 L 98 250 L 98 346 M 128 346 L 128 214 Q 140 166 158 142 L 176 142 Q 166 188 170 346
                 M 274 346 L 274 314 Q 338 232 348 102 L 348 66 L 352 102 Q 360 208 404 286 L 374 294 L 374 346
                 M 436 346 L 436 184 L 482 148 L 482 346 M 498 346 L 498 168 L 538 134 L 538 346
                 M 644 346 L 644 294 L 664 294 L 664 246 L 682 246 L 682 196 L 698 196 L 698 144
                 L 710 144 L 710 88 L 717 88 L 720 14 L 723 88 L 730 88 L 730 144
                 L 742 144 L 742 196 L 758 196 L 758 246 L 776 246 L 776 294 L 796 294 L 796 346
                 M 910 346 L 914 298 Q 954 216 1006 246 Q 1048 270 1030 330 L 1026 346
                 M 1148 346 L 1148 164 L 1222 164 L 1222 346
                 M 1258 346 L 1258 226 L 1286 226 L 1286 206 L 1336 206 L 1336 226 L 1364 226 L 1364 346"
              fill="none"
              stroke="#FBFBFB"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 720 88 L 720 346 M 350 66 L 350 346 M 1164 182 L 1206 182 L 1206 346 L 1164 346 Z"
              fill="none"
              stroke="#22C55E"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          </svg>
          <div className="mt-2.5 h-[2px] w-full overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-full origin-left bg-[#22C55E] animate-[klayGhostBar_520ms_cubic-bezier(0.37,0,0.63,1)_forwards]" />
          </div>
        </div>
      </div>

      <style>{`
        @keyframes klayGhostBar {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
      `}</style>
    </div>
  );
}

/**
 * Triggers a smooth per-page transition loader:
 * - Skips initial homepage mount (handled by `DubaiSkylineLoader`)
 * - Skips SSR, `/admin`, and `prefers-reduced-motion: reduce`
 */
export function RouteTransitionLoader({ pathname }: { pathname: string }) {
  const [status, setStatus] = useState<'idle' | 'active' | 'exiting'>('idle');
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (pathname.startsWith('/admin')) {
      setStatus('idle');
      return;
    }
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const isHome = pathname === ROUTES.home || pathname === '/staging' || pathname === '/staging/';
    if (isFirstRender.current) {
      isFirstRender.current = false;
      if (isHome) return;
    }

    setStatus('active');
    const exitTimer = window.setTimeout(() => setStatus('exiting'), TRANSITION_DURATION_MS);
    const doneTimer = window.setTimeout(
      () => setStatus('idle'),
      TRANSITION_DURATION_MS + FADE_DURATION_MS
    );

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [pathname]);

  if (status === 'idle') return null;

  return <RouteLoaderVisual exiting={status === 'exiting'} />;
}
