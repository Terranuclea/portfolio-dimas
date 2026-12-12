"use client";

/**
 * ScrollMotion — the page-wide scroll layer.
 *
 * The page used to sit still while the wheel turned. This adds three things:
 * a hairline progress rule with a mono readout, a reveal engine for every
 * direct child of a `.section`, and four CSS variables that the rest of the
 * stylesheet scrubs off (`--heroP`, `--certP`, `--vel`).
 *
 * No tween library: one rAF loop, damped values, transform/opacity only.
 * ponytail: one loop for the whole page, no per-section timelines. Split it
 * into per-section observers only if a frame budget complaint shows up.
 */

import { useEffect, useRef } from "react";

/** Direct children that rise in as they enter the viewport. */
const REVEAL = "section.section > *, .band-row";
/** Children that read better as a wipe than a rise. */
const WIPE = "h1, h2, h3, .statement, .display, .contact-big, .eyebrow-row";

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

export default function ScrollMotion() {
  const barRef = useRef<HTMLElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ---------- reveal ---------- */
    const targets = Array.from(document.querySelectorAll<HTMLElement>(REVEAL));
    for (const el of targets) {
      if (el.dataset.rv) continue;
      el.dataset.rv = "1";
      const sibs = el.parentElement ? Array.from(el.parentElement.children) : [el];
      const i = Math.min(5, Math.max(0, sibs.indexOf(el)));
      el.style.setProperty("--rv-i", String(i));
      el.classList.add("rv", el.matches(WIPE) ? "rv-wipe" : "rv-rise");
    }

    // Frames on the credential wall share their wall's reveal but stagger among
    // themselves; the stylesheet reads --rv-i to delay the wire draw-in.
    document.querySelectorAll<HTMLElement>(".wall-scroll .hang").forEach((el, i) => {
      el.style.setProperty("--rv-i", String(i % 6));
    });

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("rv-in");
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.06 }
    );
    targets.forEach((t) => io.observe(t));
    if (reduced) targets.forEach((t) => t.classList.add("rv-in"));

    /* ---------- scrub variables ---------- */
    let heroP = 0;
    let certP = 0.5;
    let vel = 0;
    let prevY = window.scrollY;
    let pct = -1;
    let raf = 0;
    let last = performance.now();

    // Measured on resize rather than every frame: a per-frame
    // getBoundingClientRect here would force layout behind the style writes.
    let railTop = 0;
    let railH = 0;
    const measure = () => {
      const rail = document.getElementById("credentials");
      railTop = rail ? rail.offsetTop : 0;
      railH = rail ? rail.offsetHeight : 0;
    };
    measure();

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const y = window.scrollY || 0;
      const vh = window.innerHeight;
      const k = reduced ? 1 : 1 - Math.exp(-dt * 8);

      heroP += (clamp01(y / Math.max(320, vh)) - heroP) * k;

      // 0 as the wall's top reaches 80% of the viewport, 1 as its bottom leaves.
      const span = railH + vh * 0.2;
      const local = span > 0 ? clamp01(1 - (railTop + railH - y - vh * 0.2) / span) : 0.5;
      certP += (local - certP) * k;

      vel += ((y - prevY) / dt / 900 - vel) * 0.18;
      prevY = y;

      root.style.setProperty("--heroP", heroP.toFixed(4));
      root.style.setProperty("--certP", certP.toFixed(4));
      root.style.setProperty("--vel", Math.max(-1, Math.min(1, vel)).toFixed(3));

      const bar = barRef.current;
      if (bar) {
        const max = Math.max(1, document.body.scrollHeight - vh);
        const p = clamp01(y / max);
        bar.style.transform = `scaleX(${p.toFixed(4)})`;
        const n = Math.round(p * 100);
        if (n !== pct) {
          pct = n;
          if (numRef.current) numRef.current.textContent = String(n).padStart(3, "0");
        }
      }
    };
    raf = requestAnimationFrame(frame);

    const onResize = () => {
      measure();
      // Content height changes (fonts, images) land after mount.
      if (barRef.current) pct = -1;
    };
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(onResize).catch(() => {});
    const settle = window.setTimeout(measure, 1200);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      window.clearTimeout(settle);
    };
  }, []);

  return (
    <>
      <div className="scroll-prog" aria-hidden="true">
        <i ref={barRef} />
      </div>
      <div className="scroll-readout mono-sm" aria-hidden="true">
        <span>Scroll</span>
        <span className="n">
          <span ref={numRef}>000</span>%
        </span>
      </div>
    </>
  );
}