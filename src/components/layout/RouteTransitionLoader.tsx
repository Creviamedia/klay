import React, { useEffect, useRef, useState } from 'react';
import { ROUTES } from '@/lib/routes';

const TRANSITION_DURATION_MS = 650;
const FADE_DURATION_MS = 280;

const GHOST_ROWS = [
  { delayA: 0, delayB: 200, delayC: 400, wA: 'w-48', wB: 'w-32' },
  { delayA: 600, delayB: 800, delayC: 1000, wA: 'w-56', wB: 'w-24' },
  { delayA: 1200, delayB: 1400, delayC: 1600, wA: 'w-40', wB: 'w-28' },
  { delayA: 1800, delayB: 2000, delayC: 2200, wA: 'w-52', wB: 'w-20' },
  { delayA: 2400, delayB: 2600, delayC: 2800, wA: 'w-44', wB: 'w-32' },
];

/**
 * Full white-page route transition & lazy-chunk loader:
 * - Desktop (`md:` and up): staggered `#e3e8eb` ghost-loading wave skeleton rows on white
 * - Mobile (`< md`): centered compact Dubai skyline loader on a clean white page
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
      className={`fixed inset-0 z-[85] bg-white ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100 pointer-events-auto'
      }`}
    >
      <style>{`
        @keyframes klayGhostLoading {
          from {
            background-color: rgba(227, 232, 235, 0.45);
          }
          to {
            background-color: #e3e8eb;
          }
        }
        @keyframes klayGhostBar {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
        .klay-ghost-block {
          animation: klayGhostLoading 800ms ease-in-out infinite alternate;
          background-color: rgba(227, 232, 235, 0.45);
          border-radius: 0.45rem;
        }
        @media (prefers-reduced-motion: reduce) {
          .klay-ghost-block,
          .klay-ghost-bar {
            animation: none !important;
          }
        }
      `}</style>

      {/* DESKTOP: Clean white page with #e3e8eb staggered ghost-loading wave */}
      <div className="hidden md:flex h-full w-full items-center justify-center px-10">
        <div className="w-full max-w-3xl space-y-6">
          {/* Header ghost */}
          <div className="space-y-3">
            <div className="klay-ghost-block h-3 w-28" style={{ animationDelay: '0ms' }} />
            <div className="klay-ghost-block h-8 w-80" style={{ animationDelay: '200ms' }} />
          </div>

          {/* Bordered ghost table matching #e3e8eb specification */}
          <table className="w-full border-separate border-spacing-0">
            <tbody>
              {GHOST_ROWS.map((row, idx) => {
                const isFirst = idx === 0;
                const isLast = idx === GHOST_ROWS.length - 1;
                const borderTop = isFirst ? 'border-t' : '';
                const tl = isFirst ? 'rounded-tl-[0.6rem]' : '';
                const tr = isFirst ? 'rounded-tr-[0.6rem]' : '';
                const bl = isLast ? 'rounded-bl-[0.6rem]' : '';
                const br = isLast ? 'rounded-br-[0.6rem]' : '';
                return (
                  <tr key={idx}>
                    <td
                      className={`w-14 border-b border-l border-[#e3e8eb] px-4 py-3.5 ${borderTop} ${tl} ${bl}`}
                    >
                      <div
                        className="klay-ghost-block h-8 w-8 rounded-full"
                        style={{ animationDelay: `${row.delayA}ms` }}
                      />
                    </td>
                    <td className={`border-b border-[#e3e8eb] px-4 py-3.5 ${borderTop}`}>
                      <div
                        className={`klay-ghost-block h-3.5 ${row.wA}`}
                        style={{ animationDelay: `${row.delayB}ms` }}
                      />
                      <div
                        className={`klay-ghost-block mt-2 h-2.5 ${row.wB}`}
                        style={{ animationDelay: `${row.delayC}ms` }}
                      />
                    </td>
                    <td className={`border-b border-[#e3e8eb] px-4 py-3.5 ${borderTop}`}>
                      <div
                        className="klay-ghost-block h-3 w-20 ml-auto"
                        style={{ animationDelay: `${row.delayB}ms` }}
                      />
                    </td>
                    <td
                      className={`w-20 border-b border-r border-[#e3e8eb] px-4 py-3.5 text-center ${borderTop} ${tr} ${br}`}
                    >
                      <div
                        className="klay-ghost-block h-3 w-10 mx-auto"
                        style={{ animationDelay: `${row.delayC}ms` }}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* MOBILE: Proper full white page with centered mini Dubai skyline loader */}
      <div className="flex md:hidden h-full w-full flex-col items-center justify-center bg-white px-8">
        <div className="w-full max-w-[260px] text-center">
          <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#16A34A] mb-3">
            INCORPORATING IN DUBAI
          </p>
          <svg
            viewBox="0 0 1440 360"
            className="w-full h-20 block"
            preserveAspectRatio="xMidYMax meet"
            aria-hidden="true"
          >
            <path
              d="M 16 346 L 1424 346"
              fill="none"
              stroke="rgba(12,45,72,0.22)"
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
              stroke="#0C2D48"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 720 88 L 720 346 M 350 66 L 350 346 M 1164 182 L 1206 182 L 1206 346 L 1164 346 Z"
              fill="none"
              stroke="#16A34A"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          </svg>
          <div className="mt-3 h-[2px] w-full overflow-hidden rounded-full bg-[#e3e8eb]">
            <div className="klay-ghost-bar h-full w-full origin-left bg-[#16A34A] animate-[klayGhostBar_650ms_cubic-bezier(0.37,0,0.63,1)_forwards]" />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Triggers a smooth per-page loader:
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
