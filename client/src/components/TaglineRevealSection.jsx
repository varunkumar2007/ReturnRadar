import { useEffect, useRef, useState } from 'react';

const LINES = [
  ['Every', 'misplaced', 'campus', 'item', 'carries'],
  ['a', 'trail', 'back', 'to', 'its', 'owner.'],
];

const TOTAL_WORDS = LINES.reduce((sum, line) => sum + line.length, 0);

/**
 * Tagline Reveal section with deep navy backdrop and bright cyan eyebrow.
 */
export default function TaglineRevealSection() {
  const sectionRef = useRef(null);
  const [activeWordCount, setActiveWordCount] = useState(() => {
    if (typeof window === 'undefined') return TOTAL_WORDS;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? TOTAL_WORDS
      : 0;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setActiveWordCount(TOTAL_WORDS);
      return;
    }

    let rafId = null;
    let isInZone = false;

    function updateProgress() {
      rafId = null;
      const el = sectionRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const startY = vh * 0.85;
      const endY = vh * 0.35;
      const rawProgress = (startY - rect.top) / (startY - endY);
      const clamped = Math.max(0, Math.min(1, rawProgress));
      const nextCount = Math.round(clamped * TOTAL_WORDS);

      setActiveWordCount((prev) => (nextCount > prev ? nextCount : prev));
    }

    function scheduleUpdate() {
      if (!isInZone || rafId !== null) return;
      rafId = window.requestAnimationFrame(updateProgress);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        isInZone = entries.some((entry) => entry.isIntersecting);
        if (isInZone) {
          scheduleUpdate();
        }
      },
      { rootMargin: '120px 0px 120px 0px' }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    updateProgress();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  let runningIndex = 0;

  return (
    <section
      ref={sectionRef}
      aria-label="Core ReturnRadar promise"
      className="mx-auto max-w-6xl px-4 py-24 sm:px-8"
    >
      <div className="mx-auto max-w-[680px]">
        <p className="caption-3 mb-4 uppercase tracking-widest text-[#22D3EE]">
          Why ReturnRadar exists
        </p>
        <h2 className="heading-3 sm:heading-2 text-[#F8FAFC]">
          {LINES.map((line, lineIdx) => (
            <span key={lineIdx} className="block">
              {line.map((word) => {
                const wordIndex = runningIndex;
                runningIndex += 1;
                const isActive = wordIndex < activeWordCount;

                return (
                  <span
                    key={`${lineIdx}-${wordIndex}`}
                    className={`mr-3 inline-block transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isActive ? 'opacity-100' : 'opacity-30'
                    }`}
                  >
                    {word}
                  </span>
                );
              })}
            </span>
          ))}
        </h2>
        <p className="body-3 mt-6 max-w-[680px] text-[#94A3B8]">
          Structured intake keeps public listings clear while hiding private
          verification clues until an owner proves a match.
        </p>
      </div>
    </section>
  );
}
