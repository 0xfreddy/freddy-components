"use client";

import { useState, useRef, useEffect, useCallback } from "react";

/**
 * Wordmark Footer — Rauno Freiberg craft, Ruixen UI edition.
 *
 * Centered giant wordmark on a full-width dark surface with a subtle
 * bottom clip. Move your cursor and the metallic shine follows —
 * a radial gradient spotlight tracks the pointer with lerped
 * smoothing at 60fps via direct DOM writes, zero re-renders.
 * A vertical mask handles the half-cut fade independently.
 * cursor: pointer. The light IS the interaction.
 */

/* ── Types ── */

interface WordmarkFooterProps {
  brandName?: string;
}

/* ── Scoped CSS ── */

const STYLE = `
.wf{
  --wf-bg:#eef0f2;
  --wf-line:transparent
}
.dark .wf,[data-theme="dark"] .wf{
  --wf-bg:#111113;
  --wf-line:rgba(255,255,255,.08)
}
`.replace(/\n/g, "");

/* ── Radial shine gradient — follows cursor ── */

function makeShine(x: number, y: number): string {
  return `radial-gradient(ellipse 100% 100% at ${x.toFixed(1)}% ${y.toFixed(1)}%, rgba(255,255,255,.95) 0%, #d4d8dc 24%, #cbd0d4 50%, #d8dcdf 100%)`;
}

/* ── Vertical mask — dims bottom for the half-cut, independent of shine ── */

/* ── Main component ── */

export function WordmarkFooter({
  brandName = "Ruixen UI",
}: WordmarkFooterProps) {
  const [inView, setInView] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  /* ── Cursor-tracking state — refs only, zero re-renders ── */

  const hovering = useRef(false);
  const curX = useRef(50);
  const curY = useRef(30);
  const tgtX = useRef(50);
  const tgtY = useRef(30);
  const raf = useRef(0);

  /* ── Per-frame lerp loop — direct DOM writes ── */

  const paint = useCallback(() => {
    curX.current += (tgtX.current - curX.current) * 0.1;
    curY.current += (tgtY.current - curY.current) * 0.1;

    const grad = makeShine(curX.current, curY.current);

    sectionRef.current?.style.setProperty("--wordmark-shine", grad);

    const dx = Math.abs(tgtX.current - curX.current);
    const dy = Math.abs(tgtY.current - curY.current);

    if (hovering.current || dx > 0.05 || dy > 0.05) {
      raf.current = requestAnimationFrame(paint);
    }
  }, []);

  const onMove = useCallback(
    (e: React.MouseEvent) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const r = sectionRef.current?.getBoundingClientRect();
      if (!r) return;
      tgtX.current = ((e.clientX - r.left) / r.width) * 100;
      tgtY.current = ((e.clientY - r.top) / r.height) * 100;

      if (!hovering.current) {
        hovering.current = true;
        raf.current = requestAnimationFrame(paint);
      }
    },
    [paint],
  );

  const onLeave = useCallback(() => {
    hovering.current = false;
    tgtX.current = 50;
    tgtY.current = 30;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(paint);
  }, [paint]);

  /* ── Cleanup ── */

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  /* ── IntersectionObserver ── */

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { threshold: 0.1 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="wf"
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      aria-label={brandName}
    >
      <style dangerouslySetInnerHTML={{ __html: STYLE }} />
      <div
        className="wordmark-marquee"
        aria-hidden="true"
        style={{ animationPlayState: inView ? "running" : "paused" }}
      >
        {[0, 1].map((copy) => (
          <span className="wordmark-copy" key={copy}>
            {brandName}
          </span>
        ))}
      </div>
    </section>
  );
}

export default WordmarkFooter;
