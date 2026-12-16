import React, { useEffect, useState } from 'react';
import { ROUTES } from '@/lib/routes';

let hasPlayedInPageSession = false;

const TOTAL_TICKS = 12;
const DRAW_DURATION_MS = 2300;
const EXIT_DURATION_MS = 550;

/**
 * Full-viewport architectural website loader inspired by blueprint line-draw reveals.
 * Draws the Dubai skyline (Cayan Tower, Burj Al Arab, Emirates Towers, Burj Khalifa,
 * Museum of the Future, Dubai Frame) in crisp SVG strokes, then sweeps open via an
 * upward curtain reveal into the live Klay site. Skips on SSR, admin routes, and
 * `prefers-reduced-motion: reduce`.
 */
export function DubaiSkylineLoader({ pathname }: { pathname: string }) {
  const [phase, setPhase] = useState<'idle' | 'drawing' | 'exiting' | 'done'>('idle');
  const [filledTicks, setFilledTicks] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (hasPlayedInPageSession) {
      setPhase('done');
      return;
    }

    const isHome = pathname === ROUTES.home || pathname === '/staging' || pathname === '/staging/';
    const isReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const isAdmin = pathname.startsWith('/admin');

    if (!isHome || isAdmin || isReduced || window.location.search.includes('no-loader=1')) {
      hasPlayedInPageSession = true;
      setPhase('done');
      return;
    }

    hasPlayedInPageSession = true;
    setPhase('drawing');

    const start = performance.now();
    let rafId = 0;
    let exitTimer = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / DRAW_DURATION_MS);
      const nextTicks = Math.min(TOTAL_TICKS, Math.floor(progress * TOTAL_TICKS));
      setFilledTicks((prev) => (prev === nextTicks ? prev : nextTicks));

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setFilledTicks(TOTAL_TICKS);
        setPhase('exiting');
        exitTimer = window.setTimeout(() => {
          setPhase('done');
        }, EXIT_DURATION_MS);
      }
    };

    rafId = requestAnimationFrame(tick);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        cancelAnimationFrame(rafId);
        window.clearTimeout(exitTimer);
        setPhase('exiting');
        window.setTimeout(() => setPhase('done'), 250);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(exitTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [pathname]);

  const handleSkip = () => {
    setFilledTicks(TOTAL_TICKS);
    setPhase('exiting');
    window.setTimeout(() => setPhase('done'), 250);
  };

  if (phase === 'idle' || phase === 'done') {
    return null;
  }

  const isExiting = phase === 'exiting';

  return (
    <div
      role="status"
      aria-label="Loading Klay Consultants Dubai experience"
      className={`fixed inset-0 z-[100] flex flex-col justify-between overflow-hidden bg-[#061626] text-[#FBFBFB] transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${
        isExiting ? '-translate-y-full pointer-events-none' : 'translate-y-0'
      }`}
    >
      {/* Blueprint drafting grid lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)',
          backgroundSize: '16.666% 20%',
        }}
      />

      {/* Emerald horizon ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-[radial-gradient(ellipse_at_bottom,rgba(34,197,94,0.16),transparent_70%)]"
      />

      {/* Top HUD Bar: Status Left | 12 Segmented Ticks Center | Skip Right */}
      <div className="relative z-10 flex items-center justify-between px-5 sm:px-8 pt-5 sm:pt-6">
        <span className="font-mono text-[10px] sm:text-xs tracking-[0.2em] uppercase text-white/75">
          LOADING EXPERIENCE...
        </span>

        {/* 12 segmented pill progress meter */}
        <div className="hidden sm:flex items-center gap-1" aria-hidden="true">
          {Array.from({ length: TOTAL_TICKS }).map((_, idx) => {
            const active = idx < filledTicks;
            return (
              <span
                key={idx}
                className={`h-3.5 w-1.5 rounded-[2px] border transition-colors duration-150 ${
                  active ? 'bg-[#22C55E] border-[#22C55E]' : 'bg-transparent border-white/30'
                }`}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleSkip}
          className="font-mono text-[10px] sm:text-xs tracking-[0.18em] uppercase text-white/75 hover:text-[#22C55E] transition-colors cursor-pointer"
        >
          SKIP INTRO →
        </button>
      </div>

      {/* Mobile segmented meter centered under HUD */}
      <div className="relative z-10 flex sm:hidden justify-center gap-1 mt-3" aria-hidden="true">
        {Array.from({ length: TOTAL_TICKS }).map((_, idx) => {
          const active = idx < filledTicks;
          return (
            <span
              key={idx}
              className={`h-3 w-1.5 rounded-[2px] border transition-colors duration-150 ${
                active ? 'bg-[#22C55E] border-[#22C55E]' : 'bg-transparent border-white/30'
              }`}
            />
          );
        })}
      </div>

      {/* Oversized Outlined Wordmark ("KLAY") */}
      <div className="relative z-10 px-4 sm:px-10 pt-4 sm:pt-8">
        <svg viewBox="0 0 1200 220" className="w-full h-auto max-h-[24vh]" aria-hidden="true">
          <text
            x="50%"
            y="175"
            textAnchor="middle"
            className="font-heading uppercase"
            style={{
              fontSize: '195px',
              fontWeight: 500,
              letterSpacing: '0.18em',
              fill: 'rgba(255,255,255,0.03)',
              stroke: 'rgba(251,251,251,0.72)',
              strokeWidth: '1.5px',
              strokeDasharray: 1000,
              strokeDashoffset: 1000,
              animation: `klayStrokeDraw ${DRAW_DURATION_MS * 0.75}ms cubic-bezier(0.22,1,0.36,1) forwards`,
            }}
          >
            KLAY
          </text>
        </svg>
        <p className="mt-1 text-center font-mono text-[10px] sm:text-xs tracking-[0.26em] uppercase text-[#22C55E]/90">
          DUBAI · SOVEREIGN CORPORATE ADVISORY
        </p>
      </div>

      {/* Bottom Dubai Architectural Skyline SVG Line-Draw */}
      <div className="relative z-10 w-full mt-auto">
        <svg
          viewBox="0 0 1440 320"
          className="w-full h-[30vh] sm:h-auto sm:max-h-[42vh] block"
          preserveAspectRatio="xMidYMax slice"
          aria-hidden="true"
        >
          <style>{`
            @keyframes klayStrokeDraw {
              from { stroke-dashoffset: 1000; }
              to { stroke-dashoffset: 0; }
            }
          `}</style>

          {/* Continuous base horizon + architectural skyline contour */}
          <path
            pathLength={1000}
            d="M 0 308 L 58 308 L 58 240 L 92 225 L 92 308 L 122 308
               L 122 195 Q 134 155 152 132 L 168 132 Q 158 175 162 308
               L 200 308 L 200 250 L 235 250 L 235 308 L 270 308
               L 270 280 Q 332 210 342 86 L 342 54 L 346 86 Q 354 185 398 258 L 368 265 L 368 308
               L 432 308 L 432 162 L 478 130 L 478 308 L 494 308 L 494 148 L 534 118 L 534 308
               L 575 308 L 575 248 L 615 248 L 615 308 L 642 308
               L 642 262 L 664 262 L 664 218 L 682 218 L 682 172 L 698 172 L 698 124
               L 710 124 L 710 74 L 717 74 L 720 14 L 723 74 L 730 74 L 730 124
               L 742 124 L 742 172 L 758 172 L 758 218 L 776 218 L 776 262 L 798 262 L 798 308
               L 840 308 L 840 232 L 882 232 L 882 308 L 916 308
               L 920 264 Q 960 190 1010 218 Q 1052 242 1034 294 L 1030 308
               L 1072 308 L 1072 195 L 1118 195 L 1118 308
               L 1152 308 L 1152 146 L 1226 146 L 1226 308
               L 1264 308 L 1264 222 L 1308 198 L 1352 222 L 1352 308
               L 1384 308 L 1384 248 L 1440 248"
            fill="none"
            stroke="#FBFBFB"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={1000}
            strokeDashoffset={1000}
            style={{
              animation: `klayStrokeDraw ${DRAW_DURATION_MS}ms cubic-bezier(0.42,0,0.25,1) forwards`,
            }}
          />

          {/* Secondary architectural interior lines: Burj Al Arab mast + Museum torus hole + Dubai Frame cutout */}
          <path
            pathLength={1000}
            d="M 344 54 L 344 308 M 292 242 L 368 242 M 310 198 L 364 198
               M 720 74 L 720 308 M 698 172 L 742 172 M 682 218 L 758 218
               M 946 268 Q 978 232 1004 252 Q 1018 272 982 288 Q 946 292 946 268 Z
               M 1168 164 L 1210 164 L 1210 308 L 1168 308 Z"
            fill="none"
            stroke="#22C55E"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity="0.85"
            strokeDasharray={1000}
            strokeDashoffset={1000}
            style={{
              animation: `klayStrokeDraw ${DRAW_DURATION_MS * 0.9}ms cubic-bezier(0.22,1,0.36,1) 180ms forwards`,
            }}
          />
        </svg>
      </div>
    </div>
  );
}
