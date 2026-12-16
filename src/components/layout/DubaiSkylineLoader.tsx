import React, { useEffect, useState } from 'react';
import Ola from 'ola';
import { ROUTES } from '@/lib/routes';

let hasPlayedInPageSession = false;

const TOTAL_TICKS = 12;
const DRAW_DURATION_MS = 2500;
const EXIT_DURATION_MS = 700;

/**
 * Clean architectural Dubai skyline loader using smooth ease-in-out SVG stroke drawing
 * and Ola number tweening. Frames the full Dubai skyline (Cayan Tower, Burj Al Arab,
 * Emirates Towers, Burj Khalifa, Museum of the Future, Dubai Frame, DIFC Gate) with subtle
 * UAE business-building context—no brand wordmark or skip button clutter.
 */
export function DubaiSkylineLoader({ pathname }: { pathname: string }) {
  const [phase, setPhase] = useState<'idle' | 'drawing' | 'exiting' | 'done'>('idle');
  const [filledTicks, setFilledTicks] = useState(0);
  const [percent, setPercent] = useState(0);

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

    const counter = Ola({ value: 0 }, DRAW_DURATION_MS * 0.9);
    counter.set({ value: 100 });

    const start = performance.now();
    let rafId = 0;
    let exitTimer = 0;

    // Ease-in-out curve for smooth ("easy ease") visual pacing
    const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    const tick = (now: number) => {
      const elapsed = now - start;
      const linear = Math.min(1, elapsed / DRAW_DURATION_MS);
      const eased = easeInOut(linear);
      const nextTicks = Math.min(TOTAL_TICKS, Math.floor(eased * TOTAL_TICKS));
      const nextPct = Math.min(100, Math.round(counter.value));

      setFilledTicks((prev) => (prev === nextTicks ? prev : nextTicks));
      setPercent((prev) => (prev === nextPct ? prev : nextPct));

      if (linear < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setFilledTicks(TOTAL_TICKS);
        setPercent(100);
        setPhase('exiting');
        exitTimer = window.setTimeout(() => {
          setPhase('done');
        }, EXIT_DURATION_MS);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(exitTimer);
    };
  }, [pathname]);

  if (phase === 'idle' || phase === 'done') {
    return null;
  }

  const isExiting = phase === 'exiting';

  return (
    <div
      role="status"
      aria-label="Loading Dubai business setup experience"
      className={`fixed inset-0 z-[100] flex flex-col justify-between overflow-hidden bg-[#061626] text-[#FBFBFB] transition-transform duration-700 ease-[cubic-bezier(0.45,0.05,0.25,1)] ${
        isExiting ? '-translate-y-full pointer-events-none' : 'translate-y-0'
      }`}
    >
      {/* Subtle blueprint drafting grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)',
          backgroundSize: '16.666% 20%',
        }}
      />

      {/* Soft emerald horizon glow behind Burj Khalifa */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-[radial-gradient(ellipse_at_bottom,rgba(34,197,94,0.14),transparent_70%)]"
      />

      {/* Clean Minimal Top Meter */}
      <div className="relative z-10 flex items-center justify-center gap-3 pt-7 sm:pt-9 px-6">
        <div className="flex items-center gap-1" aria-hidden="true">
          {Array.from({ length: TOTAL_TICKS }).map((_, idx) => {
            const active = idx < filledTicks;
            return (
              <span
                key={idx}
                className={`h-3 w-1.5 rounded-[2px] border transition-colors duration-300 ease-in-out ${
                  active ? 'bg-[#22C55E] border-[#22C55E]' : 'bg-transparent border-white/25'
                }`}
              />
            );
          })}
        </div>
        <span className="font-mono text-[11px] tracking-[0.2em] text-white/60 tabular-nums">
          {String(percent).padStart(2, '0')}%
        </span>
      </div>

      {/* Subtle Hint of Building Business in Dubai */}
      <div className="relative z-10 mx-auto max-w-xl px-6 text-center animate-[klayFadeEase_900ms_ease-in-out_forwards]">
        <p className="font-mono text-[10px] sm:text-xs tracking-[0.28em] uppercase text-[#22C55E]/90 mb-2">
          INCORPORATING IN DUBAI
        </p>
        <p className="font-heading text-base sm:text-xl font-normal tracking-[-0.02em] text-white/80">
          Building foundations across Mainland, Free Zones &amp; DIFC.
        </p>
      </div>

      {/* Entire Dubai Skyline (Full Width Framed, Uncropped) */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-3 sm:px-8 mt-auto">
        <svg
          viewBox="0 0 1440 360"
          className="w-full h-auto max-h-[46vh] block"
          preserveAspectRatio="xMidYMax meet"
          aria-hidden="true"
        >
          <style>{`
            @keyframes klaySkylineEase {
              from { stroke-dashoffset: 1000; }
              to { stroke-dashoffset: 0; }
            }
            @keyframes klayFadeEase {
              from { opacity: 0; transform: translateY(8px); }
              to { opacity: 1; transform: translateY(0); }
            }
          `}</style>

          {/* Continuous skyline contour: Cayan Tower -> Burj Al Arab -> Emirates Towers -> Burj Khalifa -> Museum of the Future -> Dubai Frame -> DIFC Gate */}
          <path
            pathLength={1000}
            d="M 16 346 L 64 346 L 64 268 L 98 250 L 98 346 L 128 346
               L 128 214 Q 140 166 158 142 L 176 142 Q 166 188 170 346
               L 206 346 L 206 276 L 240 276 L 240 346 L 274 346
               L 274 314 Q 338 232 348 102 L 348 66 L 352 102 Q 360 208 404 286 L 374 294 L 374 346
               L 436 346 L 436 184 L 482 148 L 482 346 L 498 346 L 498 168 L 538 134 L 538 346
               L 578 346 L 578 274 L 618 274 L 618 346 L 644 346
               L 644 294 L 664 294 L 664 246 L 682 246 L 682 196 L 698 196 L 698 144
               L 710 144 L 710 88 L 717 88 L 720 14 L 723 88 L 730 88 L 730 144
               L 742 144 L 742 196 L 758 196 L 758 246 L 776 246 L 776 294 L 796 294 L 796 346
               L 836 346 L 836 258 L 876 258 L 876 346 L 910 346
               L 914 298 Q 954 216 1006 246 Q 1048 270 1030 330 L 1026 346
               L 1068 346 L 1068 220 L 1114 220 L 1114 346
               L 1148 346 L 1148 164 L 1222 164 L 1222 346
               L 1258 346 L 1258 226 L 1286 226 L 1286 206 L 1336 206 L 1336 226 L 1364 226 L 1364 346
               L 1392 346 L 1392 274 L 1424 274 L 1424 346"
            fill="none"
            stroke="#FBFBFB"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={1000}
            strokeDashoffset={1000}
            style={{
              animation: `klaySkylineEase ${DRAW_DURATION_MS}ms cubic-bezier(0.45,0.05,0.25,1) forwards`,
            }}
          />

          {/* Architectural structural details (Burj Khalifa tiers, Burj Al Arab mast, Museum eye, Dubai Frame portal, DIFC Gate arch) */}
          <path
            pathLength={1000}
            d="M 350 66 L 350 346 M 298 270 L 374 270 M 316 222 L 370 222
               M 720 88 L 720 346 M 698 196 L 742 196 M 682 246 L 758 246 M 664 294 L 776 294
               M 940 302 Q 974 264 1000 286 Q 1014 306 978 324 Q 940 328 940 302 Z
               M 1164 182 L 1206 182 L 1206 346 L 1164 346 Z
               M 1292 346 L 1292 262 L 1330 262 L 1330 346"
            fill="none"
            stroke="#22C55E"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity="0.85"
            strokeDasharray={1000}
            strokeDashoffset={1000}
            style={{
              animation: `klaySkylineEase ${DRAW_DURATION_MS * 0.92}ms cubic-bezier(0.45,0.05,0.25,1) 180ms forwards`,
            }}
          />
        </svg>
      </div>
    </div>
  );
}
