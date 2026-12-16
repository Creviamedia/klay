import React, { useEffect, useRef, useState } from 'react';
import Ola from 'ola';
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

let hasPlayedInPageSession = false;

const TOTAL_DRAW_MS = 2600;
const EXIT_DURATION_MS = 750;

/**
 * Clean architectural Dubai skyline loader with GPU-composited ease-in-out SVG stroke drawing.
 * Updates progress directly via DOM refs so React never re-renders mid-animation.
 */
export function DubaiSkylineLoader({ pathname }: { pathname: string }) {
  const [phase, setPhase] = useState<'idle' | 'drawing' | 'exiting' | 'done'>('idle');
  const barRef = useRef<HTMLDivElement>(null);
  const percentRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (hasPlayedInPageSession) {
      setPhase('done');
      return;
    }

    const isHome = isHomeLoaderPath(pathname);
    const isReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const isAdmin = pathname.startsWith('/admin');

    if (!isHome || isAdmin || isReduced || window.location.search.includes('no-loader=1')) {
      hasPlayedInPageSession = true;
      setPhase('done');
      return;
    }

    let cancelled = false;
    setPhase('drawing');

    const counter = Ola({ value: 0 }, TOTAL_DRAW_MS * 0.92);
    counter.set({ value: 100 });

    const start = performance.now();
    let rafId = 0;
    let exitTimer = 0;
    const sessionMarkTimer = window.setTimeout(() => {
      if (!cancelled) hasPlayedInPageSession = true;
    }, 120);

    // Sine ease-in-out ("easy ease") for continuous velocity glide
    const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

    const tick = (now: number) => {
      if (cancelled) return;
      const linear = Math.min(1, (now - start) / TOTAL_DRAW_MS);
      const eased = easeInOutSine(linear);

      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${eased.toFixed(4)})`;
      }
      if (percentRef.current) {
        const pct = Math.min(100, Math.round(counter.value));
        percentRef.current.textContent = `${String(pct).padStart(2, '0')}%`;
      }

      if (linear < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        hasPlayedInPageSession = true;
        if (barRef.current) barRef.current.style.transform = 'scaleX(1)';
        if (percentRef.current) percentRef.current.textContent = '100%';
        setPhase('exiting');
        exitTimer = window.setTimeout(() => {
          setPhase('done');
        }, EXIT_DURATION_MS);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      window.clearTimeout(sessionMarkTimer);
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
      style={{
        willChange: 'transform, opacity',
        transform: isExiting ? 'translate3d(0, -100%, 0)' : 'translate3d(0, 0, 0)',
        opacity: isExiting ? 0.96 : 1,
        transition: `transform ${EXIT_DURATION_MS}ms cubic-bezier(0.37, 0, 0.63, 1), opacity ${EXIT_DURATION_MS}ms cubic-bezier(0.37, 0, 0.63, 1)`,
      }}
      className={`fixed inset-0 z-[100] flex flex-col justify-between overflow-hidden bg-[#061626] text-[#FBFBFB] ${
        isExiting ? 'pointer-events-none' : ''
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

      {/* Ultra-clean Hairline Progress Bar + Ola Counter */}
      <div className="relative z-10 mx-auto flex w-full max-w-md flex-col items-center gap-2.5 px-6 pt-8 sm:pt-10">
        <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/10">
          <div
            ref={barRef}
            className="h-full w-full origin-left bg-gradient-to-r from-[#22C55E]/70 to-[#22C55E]"
            style={{ transform: 'scaleX(0)', willChange: 'transform' }}
          />
        </div>
        <span
          ref={percentRef}
          className="font-mono text-[11px] tracking-[0.22em] text-white/55 tabular-nums"
        >
          00%
        </span>
      </div>

      {/* Subtle Hint of Building Business in Dubai */}
      <div className="relative z-10 mx-auto max-w-xl px-6 text-center animate-[klayFadeEase_900ms_cubic-bezier(0.37,0,0.63,1)_forwards]">
        <p className="font-mono text-[10px] sm:text-xs tracking-[0.28em] uppercase text-[#22C55E]/90 mb-2">
          INCORPORATING IN DUBAI
        </p>
        <p className="font-heading text-base sm:text-xl font-normal tracking-[-0.02em] text-white/85">
          Building foundations across Mainland, Free Zones &amp; DIFC.
        </p>
      </div>

      {/* Entire Dubai Skyline (Staggered Layered Easy-Ease Stroke Draw) */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-3 sm:px-8 mt-auto">
        <svg
          viewBox="0 0 1440 360"
          className="w-full h-auto max-h-[46vh] block"
          preserveAspectRatio="xMidYMax meet"
          aria-hidden="true"
        >
          <style>{`
            @keyframes klayStrokeEase {
              from { stroke-dashoffset: 1000; }
              to { stroke-dashoffset: 0; }
            }
            @keyframes klayFadeEase {
              from { opacity: 0; transform: translate3d(0, 10px, 0); }
              to { opacity: 1; transform: translate3d(0, 0, 0); }
            }
            .klay-stroke {
              vector-effect: non-scaling-stroke;
              stroke-dasharray: 1000;
              stroke-dashoffset: 1000;
              will-change: stroke-dashoffset;
              animation-name: klayStrokeEase;
              animation-timing-function: cubic-bezier(0.37, 0, 0.63, 1);
              animation-fill-mode: forwards;
            }
          `}</style>

          {/* 1. Horizon Baseline */}
          <path
            pathLength={1000}
            d={DUBAI_SKYLINE_HORIZON}
            fill="none"
            stroke="rgba(251,251,251,0.35)"
            strokeWidth="1.5"
            className="klay-stroke"
            style={{ animationDuration: '1100ms', animationDelay: '0ms' }}
          />

          {/* 2. Hero Centerpiece: Burj Khalifa */}
          <path
            pathLength={1000}
            d={DUBAI_SKYLINE_BURJ_KHALIFA}
            fill="none"
            stroke="#FBFBFB"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="klay-stroke"
            style={{ animationDuration: '1650ms', animationDelay: '120ms' }}
          />

          {/* 3. Burj Al Arab Sail + Museum of the Future */}
          <path
            pathLength={1000}
            d={DUBAI_SKYLINE_BURJ_AL_ARAB}
            fill="none"
            stroke="#FBFBFB"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="klay-stroke"
            style={{ animationDuration: '1450ms', animationDelay: '280ms' }}
          />
          <path
            pathLength={1000}
            d={DUBAI_SKYLINE_MUSEUM}
            fill="none"
            stroke="#FBFBFB"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="klay-stroke"
            style={{ animationDuration: '1350ms', animationDelay: '340ms' }}
          />

          {/* 4. Cayan Tower, Emirates Towers, Dubai Frame & DIFC Gate */}
          <path
            pathLength={1000}
            d={DUBAI_SKYLINE_LEFT_TOWERS}
            fill="none"
            stroke="#FBFBFB"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="klay-stroke"
            style={{ animationDuration: '1500ms', animationDelay: '460ms' }}
          />
          <path
            pathLength={1000}
            d={DUBAI_SKYLINE_RIGHT_TOWERS}
            fill="none"
            stroke="#FBFBFB"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="klay-stroke"
            style={{ animationDuration: '1500ms', animationDelay: '520ms' }}
          />

          {/* 5. Emerald Architectural Structural Accents */}
          <path
            pathLength={1000}
            d={DUBAI_SKYLINE_ACCENTS}
            fill="none"
            stroke="#22C55E"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity="0.85"
            className="klay-stroke"
            style={{ animationDuration: '1400ms', animationDelay: '750ms' }}
          />
        </svg>
      </div>
    </div>
  );
}
