"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./text-mosaic.module.css";

export type TextMosaicProps = {
  text: string;
  image: string;
  frame?: string;
  title?: string;
  caption?: string;
  initialReveal?: number;
  distance?: number;
  pageScroll?: boolean;
};
type Cell = {
  x: number;
  y: number;
  width: number;
  pigment: string;
  ink: string;
  character: string;
};
type Layout = {
  cells: Cell[];
  height: number;
};

export function TextMosaic({
  text,
  image: src,
  frame,
  title = "Art, without walls.",
  caption = "Our manifesto",
  initialReveal = 0,
  distance = 130,
  pageScroll = false,
}: TextMosaicProps) {
  const section = useRef<HTMLElement>(null);
  const LINE = 19,
    font = "15px Georgia";
  const [WIDTH, setWidth] = useState(524);
  useEffect(() => {
    if (pageScroll) {
      setWidth(524);
      return;
    }
    const measure = document.createElement("canvas").getContext("2d");
    if (!measure) return;
    measure.font = font;
    const area = measure.measureText(text.replace(/\s+/g, " ")).width * LINE;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      const column = Math.min(width * 0.9, Math.max(330, height * 0.82));
      // The frame occupies about a third of the column width vertically.
      // Allow for word wrapping when fitting the remaining lines.
      const room = Math.max(1, height - column * 0.34);
      const fittedWidth = Math.sqrt((area * 1.08 * column) / room);
      setWidth(
        Math.round(Math.max(350, Math.min(524, column * 1.06), fittedWidth)),
      );
    });
    observer.observe(section.current!);
    return () => observer.disconnect();
  }, [pageScroll, text]);
  const [failed, fail] = useState(false);
  const backdrop = useRef<HTMLDivElement>(null);
  const ink = useRef<HTMLCanvasElement>(null);
  const thumbnail = useRef<HTMLCanvasElement>(null);
  const layout = useRef<Layout | null>(null);
  const progress = useRef(0);
  const paint = useCallback(
    (amount: number) => {
      const data = layout.current,
        surface = ink.current,
        mini = thumbnail.current;
      if (!data || !surface || !mini) return;
      const ctx = surface.getContext("2d"),
        small = mini.getContext("2d");
      if (!ctx || !small) return;
      ctx.setTransform(2, 0, 0, 2, 0, 0);
      ctx.clearRect(0, 0, WIDTH, data.height);
      small.setTransform(
        (2 * 142) / WIDTH,
        0,
        0,
        (2 * 119) / data.height,
        0,
        0,
      );
      small.clearRect(0, 0, WIDTH, data.height);
      const count = Math.floor(amount * data.cells.length);
      ctx.font = font;
      ctx.textBaseline = "alphabetic";
      const ascent = ctx.measureText("Hg").fontBoundingBoxAscent || 14;
      data.cells.forEach((cell, index) => {
        if (index < count) {
          ctx.fillStyle = cell.pigment;
          ctx.fillRect(cell.x, cell.y, cell.width + 0.25, LINE + 0.25);
          small.fillStyle = cell.pigment;
          small.fillRect(cell.x, cell.y, cell.width + 0.25, LINE + 0.25);
        }
        ctx.fillStyle = index < count ? cell.ink : "#111";
        ctx.fillText(cell.character, cell.x, cell.y + ascent);
      });
    },
    [WIDTH, LINE, font],
  );

  useEffect(() => {
    const el = section.current!;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const target = pageScroll ? window : el;
    let raf = 0;
    function draw() {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const fraction = pageScroll
        ? (innerHeight - rect.top) / (innerHeight + rect.height)
        : el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight);
      const start = Math.max(0, Math.min(1, initialReveal));
      const amount = media.matches
        ? 1
        : start + (1 - start) * Math.min(1, Math.max(0, fraction / 0.85));
      if (backdrop.current) backdrop.current.style.opacity = String(amount);
      if (progress.current !== amount) {
        progress.current = amount;
        paint(amount);
      }
    }
    function request() {
      if (!raf) raf = requestAnimationFrame(draw);
    }
    draw();
    target.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    media.addEventListener("change", request);
    return () => {
      target.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      media.removeEventListener("change", request);
      cancelAnimationFrame(raf);
    };
  }, [pageScroll, initialReveal, paint, distance]);
  useEffect(() => {
    fail(false);
    layout.current = null;
    let cancelled = false;
    const image = new window.Image();
    const prepare = () => {
      if (
        cancelled ||
        !image.naturalWidth ||
        !ink.current ||
        !thumbnail.current
      )
        return;
      const buffer = document.createElement("canvas"),
        ctx = buffer.getContext("2d", { willReadFrequently: true });
      if (!ctx) {
        fail(true);
        return;
      }
      ctx.font = font;
      const lines: { text: string; y: number }[] = [];
      let y = 0;
      // A continuous visual text field keeps the miniature intact, as in the
      // native white-surface reveal. Accessible paragraphs remain below.
      const visualParagraphs = [text.trim().replace(/\s+/g, " ") || " "];
      visualParagraphs.forEach((paragraph) => {
        let line = "";
        paragraph.split(" ").forEach((word) => {
          const candidate = line ? `${line} ${word}` : word;
          if (line && ctx.measureText(candidate).width > WIDTH) {
            lines.push({ text: line, y });
            y += LINE;
            line = word;
          } else line = candidate;
        });
        if (line) {
          lines.push({ text: line, y });
          y += LINE;
        }
      });
      buffer.width = WIDTH;
      buffer.height = y;
      const scale = Math.max(
        WIDTH / image.naturalWidth,
        y / image.naturalHeight,
      );
      ctx.drawImage(
        image,
        (WIDTH - image.naturalWidth * scale) / 2,
        (y - image.naturalHeight * scale) / 2,
        image.naturalWidth * scale,
        image.naturalHeight * scale,
      );
      const pixels = ctx.getImageData(0, 0, WIDTH, y).data;
      ctx.font = font;
      const cells: Cell[] = [];
      lines.forEach((line, lineIndex) => {
        const spaces = [...line.text].filter((c) => c === " ").length;
        const extra =
          lineIndex < lines.length - 1 && spaces
            ? (WIDTH - ctx.measureText(line.text).width) / spaces
            : 0;
        let spacing = 0;
        let prefix = "",
          x = 0;
        for (const character of line.text) {
          prefix += character;
          if (character === " ") spacing += extra;
          const end = ctx.measureText(prefix).width + spacing,
            width = end - x,
            rgb = [0, 0, 0];
          let count = 0;
          for (let row = line.y; row < Math.min(y, line.y + LINE); row++)
            for (
              let col = Math.floor(x);
              col < Math.min(WIDTH, Math.ceil(end));
              col++
            ) {
              const p = (row * WIDTH + col) * 4;
              rgb.forEach((_, i) => (rgb[i] += pixels[p + i]));
              count++;
            }
          const average = rgb.map((v) => Math.round(v / Math.max(1, count)));
          cells.push({
            x,
            y: line.y,
            width,
            pigment: `rgb(${average.join(" ")})`,
            ink: `rgb(${average.map((v) => Math.min(255, Math.round(v * 1.12 + 40))).join(" ")})`,
            character,
          });
          x = end;
        }
      });
      layout.current = { cells, height: y };
      ink.current.width = WIDTH * 2;
      ink.current.height = y * 2;
      thumbnail.current.width = 284;
      thumbnail.current.height = 238;
      paint(progress.current);
    };
    image.onload = () => {
      void document.fonts.ready.then(prepare).catch(() => {
        if (!cancelled) fail(true);
      });
    };

    image.crossOrigin = "anonymous";
    image.onerror = () => {
      if (!cancelled) fail(true);
    };
    image.src = src;
    return () => {
      cancelled = true;
      image.onload = null;
      image.onerror = null;
    };
  }, [paint, src, text]);
  return (
    <section
      ref={section}
      className={styles.scene}
      data-page={pageScroll}
      tabIndex={pageScroll ? undefined : 0}
      aria-label={title}
    >
      <div
        style={{
          height: pageScroll ? "100%" : 100 + Math.max(10, distance) + "%",
        }}
      >
        <div className={styles.pin}>
          <div
            className={styles.backdrop}
            ref={backdrop}
            style={{ backgroundImage: "url(" + JSON.stringify(src) + ")" }}
          />
          <div className={styles.composition}>
            <figure>
              <div className={styles.frame}>
                <canvas ref={thumbnail} aria-hidden="true" />
                {frame && <img src={frame} alt="" />}
              </div>
              <figcaption>
                {title}
                <small>{caption}</small>
              </figcaption>
            </figure>
            <p className={failed ? undefined : styles.reader}>{text}</p>
            <canvas
              hidden={failed}
              ref={ink}
              className={styles.ink}
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
