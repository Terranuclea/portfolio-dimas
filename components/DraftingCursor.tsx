"use client";

/**
 * Drafting Cursor — a page-wide crosshair with edge rulers, a coordinate
 * readout, drag-to-measure and pins.
 *
 * Reimplemented against the published prop surface of React Bits Pro's
 * `drafting-cursor` (the Pro registry is licence-gated, so nothing is
 * installed from it) and tuned to this site's drafting palette: ink hairlines,
 * blueprint-red notches and measurements, mono readout.
 */

import { useEffect, useRef } from "react";

type Props = {
  color?: string;
  accentColor?: string;
  lineWidth?: number;
  lineStyle?: "solid" | "dashed" | "dotted";
  lineOpacity?: number;
  gap?: number;
  marker?: "dot" | "ring" | "square";
  markerSize?: number;
  showCoordinates?: boolean;
  label?: string;
  units?: "px" | "percent" | "normalized";
  chip?: "ink" | "accent" | "subtle";
  fontFamily?: string;
  rulers?: "hover" | "always" | "none";
  rulerSize?: number;
  tickSpacing?: number;
  grid?: number;
  snap?: boolean;
  smoothing?: number;
  measure?: boolean;
  measureHold?: number;
  pins?: boolean;
  maxPins?: number;
  pinLife?: number;
  intro?: boolean;
  introDuration?: number;
  hideCursor?: boolean;
  disabled?: boolean;
  /** Hand over to another cursor inside this selector (e.g. the credential wall). */
  standDownSelector?: string;
  formatCoordinates?: (x: number, y: number) => string;
};

type Measure = { x1: number; y1: number; x2: number; y2: number; born: number };
type Pin = { x: number; y: number; born: number };

export default function DraftingCursor({
  color = "#14110f",
  accentColor = "#b8353f",
  lineWidth = 1,
  lineStyle = "dashed",
  lineOpacity = 0.34,
  gap = 9,
  marker = "square",
  markerSize = 6,
  showCoordinates = true,
  label = "",
  units = "px",
  chip = "ink",
  fontFamily = "",
  rulers = "always",
  rulerSize = 20,
  tickSpacing = 10,
  grid = 0,
  snap = false,
  smoothing = 0,
  measure = true,
  measureHold = 2.5,
  pins = true,
  maxPins = 4,
  pinLife = 8,
  intro = true,
  introDuration = 0.7,
  hideCursor = true,
  disabled = false,
  standDownSelector = "",
  formatCoordinates,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || disabled) return;

    // A crosshair is meaningless on a touch-only device; anything that can
    // hover (or reports no pointer at all, as headless browsers do) gets it.
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const hasFine = window.matchMedia("(any-pointer: fine)").matches;
    if (coarse && !hasFine) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let last = performance.now();
    let alive = true;

    const pointer = { x: -999, y: -999, inside: false };
    const lens = { x: 0, y: 0, placed: false };
    let spread = intro ? 0 : 1;
    let overNative = false;
    let pressed = false;
    let dragging = false;
    const origin = { x: 0, y: 0 };
    const tip = { x: 0, y: 0 };
    let shift = false;
    let cursorLabel = "";
    let stoodDown = false;
    const measures: Measure[] = [];
    const pinList: Pin[] = [];

    // Another cursor owns the pointer inside standDownSelector; this one keeps
    // quiet there so the two never draw over each other.
    const inStandDown = (x: number, y: number) => {
      if (!standDownSelector) return false;
      const el = document.elementFromPoint(x, y) as HTMLElement | null;
      return Boolean(el?.closest(standDownSelector));
    };

    const mono = () => fontFamily || getComputedStyle(document.documentElement).getPropertyValue("--mono").trim() || "ui-monospace, monospace";

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      wake();
    };

    const crisp = (v: number) => (Math.round(v * dpr) + 0.5) / dpr;

    const readout = (x: number, y: number) => {
      if (formatCoordinates) return formatCoordinates(x, y);
      const cx = units === "percent" ? (x / w) * 100 : units === "normalized" ? x / w : x;
      const cy = units === "percent" ? (y / h) * 100 : units === "normalized" ? y / h : y;
      const fmt = (v: number) =>
        units === "px" ? String(Math.round(v)).padStart(4, "0") : v.toFixed(units === "normalized" ? 3 : 1);
      return `X ${fmt(cx)}  Y ${fmt(cy)}`;
    };

    const chipBox = (text: string, x: number, y: number) => {
      ctx.font = `500 9.5px ${mono()}`;
      const tw = ctx.measureText(text).width;
      const pad = 6;
      const bw = tw + pad * 2;
      const bh = 18;
      let bx = x + 14;
      let by = y + 14;
      if (bx + bw > w - 4) bx = x - 14 - bw;
      if (by + bh > h - 4) by = y - 14 - bh;
      return { bx, by, bw, bh, pad };
    };

    const drawChip = (text: string, x: number, y: number) => {
      if (!text) return;
      const { bx, by, bw, bh, pad } = chipBox(text, x, y);
      ctx.globalAlpha = 1;
      ctx.fillStyle = chip === "accent" ? accentColor : chip === "subtle" ? "rgba(20,17,15,0.72)" : color;
      ctx.fillRect(crisp(bx), crisp(by), bw, bh);
      ctx.fillStyle = chip === "accent" ? "#f2eee8" : "#f2eee8";
      ctx.font = `500 9.5px ${mono()}`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(text, bx + pad, by + bh / 2 + 0.5);
    };

    const rulerTicks = (horizontal: boolean, alpha: number) => {
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = accentColor;
      ctx.fillStyle = accentColor;
      ctx.lineWidth = lineWidth;
      ctx.font = `500 8px ${mono()}`;
      const span = horizontal ? w : h;
      for (let p = 0; p <= span; p += tickSpacing) {
        const major = p % (tickSpacing * 10) === 0;
        const mid = p % (tickSpacing * 5) === 0;
        const len = major ? rulerSize * 0.55 : mid ? rulerSize * 0.34 : rulerSize * 0.2;
        ctx.beginPath();
        if (horizontal) {
          ctx.moveTo(crisp(p), 0);
          ctx.lineTo(crisp(p), len);
        } else {
          ctx.moveTo(0, crisp(p));
          ctx.lineTo(len, crisp(p));
        }
        ctx.stroke();
        if (major && p > 0) {
          ctx.globalAlpha = alpha * 0.9;
          if (horizontal) {
            ctx.textAlign = "left";
            ctx.textBaseline = "top";
            ctx.fillText(String(p), p + 2, rulerSize * 0.6);
          } else {
            ctx.save();
            ctx.translate(rulerSize * 0.62, p + 2);
            ctx.rotate(-Math.PI / 2);
            ctx.textAlign = "right";
            ctx.textBaseline = "top";
            ctx.fillText(String(p), 0, 0);
            ctx.restore();
          }
          ctx.globalAlpha = alpha;
        }
      }
      // the ruler rule itself
      ctx.globalAlpha = alpha * 0.9;
      ctx.beginPath();
      if (horizontal) {
        ctx.moveTo(0, crisp(rulerSize));
        ctx.lineTo(w, crisp(rulerSize));
      } else {
        ctx.moveTo(crisp(rulerSize), 0);
        ctx.lineTo(crisp(rulerSize), h);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
    };

    const dashFor = () => {
      if (lineStyle === "dashed") ctx.setLineDash([3, 4]);
      else if (lineStyle === "dotted") ctx.setLineDash([1, 3]);
      else ctx.setLineDash([]);
    };

    const drawCrosshair = () => {
      const x = lens.x;
      const y = lens.y;
      const g = pressed ? gap * 0.45 : gap;
      ctx.globalAlpha = lineOpacity * spread;
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      dashFor();
      ctx.beginPath();
      ctx.moveTo(crisp(x), 0);
      ctx.lineTo(crisp(x), y - g);
      ctx.moveTo(crisp(x), y + g);
      ctx.lineTo(crisp(x), h);
      ctx.moveTo(0, crisp(y));
      ctx.lineTo(x - g, crisp(y));
      ctx.moveTo(x + g, crisp(y));
      ctx.lineTo(w, crisp(y));
      ctx.stroke();
      ctx.setLineDash([]);

      // marker
      ctx.globalAlpha = 1;
      ctx.fillStyle = accentColor;
      ctx.strokeStyle = accentColor;
      const s = markerSize;
      if (marker === "dot") {
        ctx.beginPath();
        ctx.arc(x, y, s / 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (marker === "ring") {
        ctx.beginPath();
        ctx.arc(x, y, s / 2 + 1, 0, Math.PI * 2);
        ctx.lineWidth = lineWidth + 0.5;
        ctx.stroke();
      } else {
        ctx.fillRect(Math.round(x) - s / 2, Math.round(y) - s / 2, s, s);
      }

      // grid patch
      if (grid > 0) {
        ctx.globalAlpha = lineOpacity * 0.45 * spread;
        ctx.strokeStyle = color;
        ctx.lineWidth = 0.6;
        ctx.setLineDash([]);
        const half = 90;
        ctx.beginPath();
        for (let gx = Math.floor((x - half) / grid) * grid; gx < x + half; gx += grid) {
          ctx.moveTo(crisp(gx), y - half);
          ctx.lineTo(crisp(gx), y + half);
        }
        for (let gy = Math.floor((y - half) / grid) * grid; gy < y + half; gy += grid) {
          ctx.moveTo(x - half, crisp(gy));
          ctx.lineTo(x + half, crisp(gy));
        }
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // readout
      if (showCoordinates || label) {
        const parts: string[] = [];
        if (label) parts.push(label);
        if (showCoordinates) parts.push(readout(x, y));
        if (cursorLabel) parts.push(cursorLabel);
        drawChip(parts.join("  ·  "), x, y);
      }
    };

    const drawMeasure = (m: { x1: number; y1: number; x2: number; y2: number }, alpha: number) => {
      const dx = m.x2 - m.x1;
      const dy = m.y2 - m.y1;
      const len = Math.hypot(dx, dy);
      const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = accentColor;
      ctx.fillStyle = accentColor;
      ctx.lineWidth = lineWidth;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(crisp(m.x1), crisp(m.y1));
      ctx.lineTo(crisp(m.x2), crisp(m.y2));
      ctx.stroke();
      // run / rise guides
      ctx.globalAlpha = alpha * 0.5;
      ctx.beginPath();
      ctx.moveTo(crisp(m.x1), crisp(m.y1));
      ctx.lineTo(crisp(m.x2), crisp(m.y1));
      ctx.lineTo(crisp(m.x2), crisp(m.y2));
      ctx.stroke();
      ctx.setLineDash([]);
      // end ticks
      ctx.globalAlpha = alpha;
      for (const [px, py] of [
        [m.x1, m.y1],
        [m.x2, m.y2],
      ]) {
        ctx.fillRect(Math.round(px) - 2, Math.round(py) - 2, 5, 5);
      }
      // label
      const text = `Δx ${Math.round(dx)}  Δy ${Math.round(dy)}  ${Math.round(len)}px  ${Math.round(ang)}°`;
      ctx.font = `500 9.5px ${mono()}`;
      const tw = ctx.measureText(text).width;
      const mx = (m.x1 + m.x2) / 2;
      const my = (m.y1 + m.y2) / 2;
      ctx.fillStyle = accentColor;
      ctx.fillRect(crisp(mx + 8), crisp(my - 20), tw + 12, 17);
      ctx.fillStyle = "#f2eee8";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(text, mx + 14, my - 11);
      ctx.globalAlpha = 1;
    };

    const drawPin = (p: Pin, alpha: number) => {
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = accentColor;
      ctx.fillStyle = accentColor;
      ctx.lineWidth = lineWidth;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(crisp(p.x), p.y - 10);
      ctx.lineTo(crisp(p.x), p.y - 4);
      ctx.stroke();
      ctx.font = `500 8.5px ${mono()}`;
      ctx.textAlign = "left";
      ctx.textBaseline = "bottom";
      ctx.fillText(readout(p.x, p.y), p.x + 8, p.y - 4);
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      raf = 0;
      if (!alive) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      // The other cursor owns this zone: wipe the layer and park the loop until
      // the next pointer move.
      if (stoodDown) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        spread = 0;
        raf = 0;
        return;
      }

      const target = pointer.inside && !overNative ? 1 : 0;
      spread += (target - spread) * (1 - Math.exp(-dt / Math.max(0.001, introDuration / 3)));

      if (pointer.inside) {
        if (!lens.placed || smoothing <= 0) {
          lens.x = pointer.x;
          lens.y = pointer.y;
          lens.placed = true;
        } else {
          const lag = 0.02 + smoothing * 0.3;
          lens.x += (pointer.x - lens.x) * (1 - Math.exp(-dt / lag));
          lens.y += (pointer.y - lens.y) * (1 - Math.exp(-dt / lag));
        }
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const rulerAlpha = rulers === "none" ? 0 : rulers === "always" ? 0.55 : 0.55 * spread;
      if (rulerAlpha > 0.01) rulerTicks(true, rulerAlpha), rulerTicks(false, rulerAlpha);

      for (const m of measures) {
        const age = (now - m.born) / 1000;
        const life = measureHold === Infinity ? 1 : Math.max(0, 1 - Math.max(0, age - measureHold) / 0.6);
        if (life > 0) drawMeasure(m, life);
      }
      for (const p of pinList) {
        const age = (now - p.born) / 1000;
        const life = pinLife === 0 ? 1 : Math.max(0, 1 - Math.max(0, age - pinLife) / 0.6);
        if (life > 0) drawPin(p, life);
      }

      if (spread > 0.01 && !overNative) drawCrosshair();
      if (pressed && dragging && measure) {
        const end = shift ? lock45(origin, tip) : tip;
        drawMeasure({ x1: origin.x, y1: origin.y, x2: end.x, y2: end.y }, 1);
      }

      const settling =
        (target === 1 && spread < 0.999) ||
        (target === 0 && spread > 0.001) ||
        Math.abs(lens.x - pointer.x) > 0.4 ||
        Math.abs(lens.y - pointer.y) > 0.4 ||
        measures.some((m) => measureHold === Infinity || now - m.born < (measureHold + 0.6) * 1000) ||
        pinList.some((p) => pinLife === 0 || now - p.born < (pinLife + 0.6) * 1000) ||
        (pressed && dragging);
      if (settling) raf = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (raf || !alive) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const lock45 = (a: { x: number; y: number }, b: { x: number; y: number }) => {
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const step = Math.PI / 4;
      const ang = Math.round(Math.atan2(dy, dx) / step) * step;
      const len = Math.hypot(dx, dy);
      return { x: a.x + Math.cos(ang) * len, y: a.y + Math.sin(ang) * len };
    };

    const interactiveAt = (x: number, y: number) => {
      const el = document.elementFromPoint(x, y) as HTMLElement | null;
      if (!el) return null;
      return el.closest("input, textarea, select, [contenteditable='true'], [data-cursor='native']") as HTMLElement | null;
    };

    const labelAt = (x: number, y: number) => {
      const el = document.elementFromPoint(x, y) as HTMLElement | null;
      const tagged = el?.closest("[data-cursor-label]") as HTMLElement | null;
      if (tagged) return tagged.getAttribute("data-cursor-label") || "";
      if (el?.closest("a, button")) return "OPEN";
      return "";
    };

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.inside = true;
      shift = e.shiftKey;
      overNative = Boolean(interactiveAt(e.clientX, e.clientY));
      cursorLabel = overNative ? "" : labelAt(e.clientX, e.clientY);
      stoodDown = inStandDown(e.clientX, e.clientY);
      if (pressed) {
        tip.x = e.clientX;
        tip.y = e.clientY;
        if (Math.hypot(tip.x - origin.x, tip.y - origin.y) > 4) dragging = true;
      }
      wake();
    };

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.inside = true;
      pressed = true;
      dragging = false;
      origin.x = e.clientX;
      origin.y = e.clientY;
      tip.x = e.clientX;
      tip.y = e.clientY;
      shift = e.shiftKey;
      stoodDown = inStandDown(e.clientX, e.clientY);
      wake();
    };

    const onUp = (e: PointerEvent) => {
      if (!pressed) return;
      pressed = false;
      if (dragging && measure) {
        const end = shift ? lock45(origin, tip) : { x: e.clientX, y: e.clientY };
        if (Math.hypot(end.x - origin.x, end.y - origin.y) > 4) {
          measures.push({ x1: origin.x, y1: origin.y, x2: end.x, y2: end.y, born: performance.now() });
          if (measures.length > 3) measures.shift();
        }
      } else if (pins && !interactiveAt(e.clientX, e.clientY) && !inStandDown(e.clientX, e.clientY)) {
        pinList.push({ x: e.clientX, y: e.clientY, born: performance.now() });
        while (pinList.length > maxPins) pinList.shift();
      }
      dragging = false;
      wake();
    };

    const onLeave = () => {
      pointer.inside = false;
      overNative = false;
      wake();
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        pressed = false;
        dragging = false;
        measures.length = 0;
        wake();
      }
      if (e.key === "Shift") {
        shift = true;
        wake();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "Shift") {
        shift = false;
        wake();
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointerleave", onLeave, { passive: true });
    window.addEventListener("resize", resize);
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKeyUp);

    // The page can scroll under a still pointer, so re-test the zone on scroll.
    let zoneQueued = false;
    const onScroll = () => {
      if (!pointer.inside || zoneQueued) return;
      zoneQueued = true;
      requestAnimationFrame(() => {
        zoneQueued = false;
        const next = inStandDown(pointer.x, pointer.y);
        if (next !== stoodDown) {
          stoodDown = next;
          wake();
        }
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    if (hideCursor) document.documentElement.classList.add("drafting-cursor");

    resize();
    wake();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("scroll", onScroll);
      document.documentElement.classList.remove("drafting-cursor");
    };
  }, [
    color,
    accentColor,
    lineWidth,
    lineStyle,
    lineOpacity,
    gap,
    marker,
    markerSize,
    showCoordinates,
    label,
    units,
    chip,
    fontFamily,
    rulers,
    rulerSize,
    tickSpacing,
    grid,
    smoothing,
    measure,
    measureHold,
    pins,
    maxPins,
    pinLife,
    intro,
    introDuration,
    hideCursor,
    disabled,
    standDownSelector,
    formatCoordinates,
  ]);

  return (
    <canvas
      ref={canvasRef}
      className="drafting-cursor-layer"
      aria-hidden="true"
      style={{ position: "fixed", inset: 0, zIndex: 9999, pointerEvents: "none" }}
    />
  );
}
