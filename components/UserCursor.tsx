"use client";

/**
 * UserCursor — a collaborator-style cursor for one zone of the page.
 *
 * Reimplemented against the published prop surface of React Bits Pro's
 * `user-cursor` (the Pro registry is licence-gated, so nothing is installed
 * from it): a pointer with a name tag that trails it, like a second person
 * moving around the same document.
 *
 * It only exists inside `zone`. The drafting crosshair stands down there
 * (see the `standDownSelector` prop on DraftingCursor) so the two never
 * overlap, and the native arrow is hidden by `html.user-cursor`.
 */

import { useEffect, useRef } from "react";

type Props = {
  /** Name on the tag. */
  name?: string;
  /** The cursor is only drawn while the pointer is inside this selector. */
  zone?: string;
  /** Tag fill. */
  color?: string;
  /** Pointer stroke and tag text. */
  ink?: string;
  /** 0 snaps, 0.2 trails. Larger values drag more. */
  smoothing?: number;
  disabled?: boolean;
};

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

export default function UserCursor({
  name = "user",
  zone = "#credentials",
  color = "#b8353f",
  ink = "#f2eee8",
  smoothing = 0.09,
  disabled = false,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || disabled) return;

    // A name tag is meaningless on a touch-only device; hover-capable or
    // pointer-less environments (headless) still get it.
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
    let alive = true;
    let last = performance.now();
    let settleAt = 0;

    const pointer = { x: -999, y: -999, inside: false, inZone: false };
    const lens = { x: -999, y: -999, placed: false };
    const tag = { x: -999, y: -999, placed: false };
    let show = 0;
    let press = 0;
    let down = false;

    const mono = () =>
      getComputedStyle(document.documentElement).getPropertyValue("--mono").trim() ||
      "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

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

    const inZone = (x: number, y: number) => {
      const el = document.elementFromPoint(x, y) as HTMLElement | null;
      if (!el) return false;
      if (el.closest("[data-cursor='native']")) return false;
      return Boolean(el.closest(zone));
    };

    const roundRect = (x: number, y: number, rw: number, rh: number, r: number) => {
      if (typeof ctx.roundRect === "function") {
        ctx.beginPath();
        ctx.roundRect(x, y, rw, rh, r);
        return;
      }
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + rw, y, x + rw, y + rh, r);
      ctx.arcTo(x + rw, y + rh, x, y + rh, r);
      ctx.arcTo(x, y + rh, x, y, r);
      ctx.arcTo(x, y, x + rw, y, r);
      ctx.closePath();
    };

    const draw = () => {
      const ax = lens.x;
      const ay = lens.y;
      const s = 0.86 + press * 0.14;

      ctx.save();
      ctx.translate(ax, ay);
      ctx.scale(s, s);

      // pointer: a real arrow outline, so it still reads as a cursor
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 17.5);
      ctx.lineTo(4.7, 12.9);
      ctx.lineTo(7.8, 19.8);
      ctx.lineTo(10.9, 18.2);
      ctx.lineTo(7.8, 11.5);
      ctx.lineTo(14, 10.9);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = ink;
      ctx.stroke();

      // tag: follows the pointer with its own lag, so it trails like a person
      const tx = tag.placed ? tag.x - ax : 13;
      const ty = tag.placed ? tag.y - ay : 17;
      ctx.translate(tx, ty);
      ctx.font = `500 10px ${mono()}`;
      const label = name.toLowerCase();
      const tw = ctx.measureText(label).width;
      const padX = 8;
      const bw = tw + padX * 2;
      const bh = 19;
      roundRect(0, 0, bw, bh, 4);
      ctx.fillStyle = color;
      ctx.globalAlpha = clamp01(show);
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(label, padX, bh / 2 + 0.5);
      ctx.restore();
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      raf = 0;
      if (!alive) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      const active = pointer.inside && pointer.inZone;
      const target = active ? 1 : 0;
      show += (target - show) * (reduced ? 1 : 1 - Math.exp(-dt / 0.12));

      if (active) {
        const lag = reduced ? 0 : smoothing;
        if (!lens.placed || lag <= 0) {
          lens.x = pointer.x;
          lens.y = pointer.y;
          lens.placed = true;
        } else {
          lens.x += (pointer.x - lens.x) * (1 - Math.exp(-dt / lag));
          lens.y += (pointer.y - lens.y) * (1 - Math.exp(-dt / lag));
        }
        const tagLag = reduced ? 0 : smoothing * 3.2;
        if (!tag.placed || tagLag <= 0) {
          tag.x = pointer.x;
          tag.y = pointer.y;
          tag.placed = true;
        } else {
          tag.x += (pointer.x - tag.x) * (1 - Math.exp(-dt / tagLag));
          tag.y += (pointer.y - tag.y) * (1 - Math.exp(-dt / tagLag));
        }
      }

      press += ((down ? 1 : 0) - press) * (reduced ? 1 : 1 - Math.exp(-dt / 0.06));

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (show > 0.01) draw();

      const moving =
        Math.abs(lens.x - pointer.x) > 0.4 ||
        Math.abs(lens.y - pointer.y) > 0.4 ||
        Math.abs(tag.x - pointer.x) > 0.4 ||
        Math.abs(tag.y - pointer.y) > 0.4;
      const fading = Math.abs(target - show) > 0.004;
      if (moving || fading || press > 0.004) {
        settleAt = now + 400;
        raf = requestAnimationFrame(tick);
        return;
      }
      // Idle: park the loop, but stay warm while we are inside the zone.
      if (now < settleAt) {
        raf = requestAnimationFrame(tick);
        return;
      }
      if (active) raf = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (raf || !alive) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.inside = true;
      pointer.inZone = inZone(e.clientX, e.clientY);
      document.documentElement.classList.toggle("user-cursor", pointer.inZone);
      wake();
    };

    const onDown = (e: PointerEvent) => {
      down = true;
      if (!raf) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.inside = true;
        pointer.inZone = inZone(e.clientX, e.clientY);
      }
      wake();
    };

    const onUp = () => {
      down = false;
      wake();
    };

    const onLeave = () => {
      pointer.inside = false;
      pointer.inZone = false;
      document.documentElement.classList.remove("user-cursor");
      wake();
    };

    // The page can scroll under a still pointer.
    let queued = false;
    const onScroll = () => {
      if (!pointer.inside || queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        const next = inZone(pointer.x, pointer.y);
        if (next !== pointer.inZone) {
          pointer.inZone = next;
          document.documentElement.classList.toggle("user-cursor", next);
          wake();
        }
      });
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointerleave", onLeave, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", resize);

    resize();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", resize);
      document.documentElement.classList.remove("user-cursor");
    };
  }, [name, zone, color, ink, smoothing, disabled]);

  return (
    <canvas
      ref={canvasRef}
      className="user-cursor-layer"
      aria-hidden="true"
      style={{ position: "fixed", inset: 0, zIndex: 9998, pointerEvents: "none" }}
    />
  );
}