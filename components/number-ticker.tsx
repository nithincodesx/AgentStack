"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Magic UI-style Number Ticker, own implementation.
 * Counts up once when scrolled into view (easeOutExpo via rAF).
 * Reduced motion / no-JS friendly: final value is exposed to AT,
 * animated digits are aria-hidden, width is reserved to avoid shift.
 */
export function NumberTicker({
  value,
  duration = 1600,
  className = "",
}: {
  value: number;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(value);
      return;
    }
    let raf = 0;
    const run = () => {
      if (started.current) return;
      started.current = true;
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
        setDisplay(Math.round(value * eased));
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          run();
          observer.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, duration]);

  const formatted = display.toLocaleString("en-US");
  const finalFormatted = value.toLocaleString("en-US");
  return (
    <span
      ref={ref}
      className={`number-ticker ${className}`}
      style={{ minWidth: `${finalFormatted.length}ch` }}
      aria-label={finalFormatted}
    >
      <span aria-hidden="true">{formatted}</span>
    </span>
  );
}
