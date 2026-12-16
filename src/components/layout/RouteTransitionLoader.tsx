import React, { useEffect, useRef, useState } from 'react';
import {
  DUBAI_SKYLINE_ACCENTS,
  DUBAI_SKYLINE_BURJ_AL_ARAB,
  DUBAI_SKYLINE_BURJ_KHALIFA,
  DUBAI_SKYLINE_HORIZON,
  DUBAI_SKYLINE_LEFT_TOWERS,
  DUBAI_SKYLINE_MUSEUM,
  DUBAI_SKYLINE_RIGHT_TOWERS,
  isHomeLoaderPath,
} from './dubaiSkylinePaths';

const TRANSITION_DURATION_MS = 650;
const FADE_DURATION_MS = 280;

const GHOST_ROWS = [
  { delayA: 0, delayB: 60, delayC: 120, wA: 'w-48', wB: 'w-32' },
  { delayA: 90, delayB: 150, delayC: 210, wA: 'w-56', wB: 'w-24' },
  { delayA: 180, delayB: 240, delayC: 300, wA: 'w-40', wB: 'w-28' },
  { delayA: 270, delayB: 330, delayC: 390, wA: 'w-52', wB: 'w-20' },
  { delayA: 360, delayB: 420, delayC: 480, wA: 'w-44', wB: 'w-32' },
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
              d={DUBAI_SKYLINE_HORIZON}
              fill="none"
              stroke="rgba(12,45,72,0.22)"
              strokeWidth="4"
            />
            <path
              d={`${DUBAI_SKYLINE_LEFT_TOWERS} ${DUBAI_SKYLINE_BURJ_AL_ARAB} ${DUBAI_SKYLINE_BURJ_KHALIFA} ${DUBAI_SKYLINE_MUSEUM} ${DUBAI_SKYLINE_RIGHT_TOWERS}`}
              fill="none"
              stroke="#0C2D48"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={DUBAI_SKYLINE_ACCENTS}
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

    const isHome = isHomeLoaderPath(pathname);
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
