"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import lottie, { type AnimationItem } from "lottie-web";

const GATE_KEY = "dsa-gate-v1";
const ASSET_BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "/portfolio-dimas";

export default function Preloader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const lottieRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const doneRef = useRef(false);
  const zoomedRef = useRef(false);

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const holder = lottieRef.current;
    if (!root || !stage || !holder) return;

    const release = () => {
      document.body.style.overflow = "";
    };

    const finish = () => {
      if (doneRef.current) return;
      doneRef.current = true;
      sessionStorage.setItem(GATE_KEY, "1");
      release();
      root.style.display = "none";
      window.dispatchEvent(new Event("dsa:ready"));
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const already = sessionStorage.getItem(GATE_KEY) === "1";

    if (reduced || already) {
      root.style.display = "none";
      finish();
      return;
    }

    document.body.style.overflow = "hidden";

    let anim: AnimationItem | null = null;
    let zoomTl: gsap.core.Timeline | null = null;

    // Immersive exit: dive into the search bar, hand the hero its cue mid-dive.
    const zoomOut = () => {
      if (zoomedRef.current) return;
      zoomedRef.current = true;
      release();
      window.dispatchEvent(new Event("dsa:ready"));

      zoomTl = gsap.timeline({ onComplete: finish });
      zoomTl
        .to(".preload-meta, .preload-word", { opacity: 0, duration: 0.35, ease: "power2.out" }, 0)
        .to(".preload-guides", { opacity: 0, duration: 0.5, ease: "power2.out" }, 0)
        .to(stage, { scale: 9, duration: 1.05, ease: "power3.in" }, 0.06)
        .to(root, { opacity: 0, duration: 0.9, ease: "power2.inOut" }, 0.3);
    };

    const ctx = gsap.context(() => {
      gsap.from(".preload-meta .row", { y: 8, opacity: 0, duration: 0.6, stagger: 0.08, ease: "power2.out" });
      gsap.from(".preload-guides .guide-line", { scaleX: 0, scaleY: 0, duration: 0.9, stagger: 0.05, ease: "power2.out" });
      gsap.to(".preload-word", { opacity: 1, duration: 0.6, ease: "power2.out", delay: 0.9 });
      gsap.from(stage, { scale: 0.94, opacity: 0, duration: 0.7, ease: "power2.out" });
    }, root);

    try {
      anim = lottie.loadAnimation({
        container: holder,
        renderer: "svg",
        loop: false,
        autoplay: true,
        path: `${ASSET_BASE}/lottie/search-loader.json`,
      });
      anim.setSpeed(1.55);
      anim.addEventListener("enterFrame", () => {
        if (!anim) return;
        if (counterRef.current) {
          const pct = Math.min(100, Math.round((anim.currentFrame / (anim.totalFrames - 1)) * 100));
          counterRef.current.textContent = String(pct).padStart(3, "0");
        }
        // The composition fades itself out over the last ~48 frames; hold on the
        // last fully-visible frame so the dive has something to dive into.
        if (anim.currentFrame >= 188 && !zoomedRef.current) {
          anim.goToAndStop(188, true);
          window.setTimeout(zoomOut, 260);
        }
      });
      anim.addEventListener("data_failed", () => window.setTimeout(zoomOut, 600));
    } catch {
      window.setTimeout(zoomOut, 900);
    }

    const guard = window.setTimeout(() => {
      if (!doneRef.current) zoomOut();
    }, 7000);

    const onVisibility = () => {
      if (document.hidden && !doneRef.current) zoomOut();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.clearTimeout(guard);
      document.removeEventListener("visibilitychange", onVisibility);
      zoomTl?.kill();
      anim?.destroy();
      ctx.revert();
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <div id="preloader" ref={rootRef} aria-hidden="true">
      <div className="preload-guides" aria-hidden="true">
        <span className="guide-line g-h" style={{ top: "25%" }} />
        <span className="guide-line g-h" style={{ top: "75%" }} />
        <span className="guide-line g-v" style={{ left: "25%" }} />
        <span className="guide-line g-v" style={{ left: "75%" }} />
        <span className="node" style={{ top: "25%", left: "25%" }} />
        <span className="node" style={{ top: "25%", left: "75%" }} />
        <span className="node" style={{ top: "75%", left: "25%" }} />
        <span className="node" style={{ top: "75%", left: "75%" }} />
      </div>

      <div className="preload-meta mono-sm">
        <div className="row">
          <span>Portfolio / 2026</span>
          <span>Personnel file</span>
        </div>
        <div className="row">
          <span>
            Searching record <span ref={counterRef}>000</span>
          </span>
          <span>Central Java · ID</span>
        </div>
      </div>

      <div className="preload-stage" ref={stageRef}>
        <div className="preload-lottie" ref={lottieRef} aria-hidden="true" />
        <div className="preload-word">
          <div className="mono" style={{ letterSpacing: "0.3em" }}>
            Dimas Syailendra Azis
          </div>
          <div className="mono-sm faint" style={{ marginTop: 8 }}>
            Geophysical Engineering
          </div>
        </div>
      </div>
    </div>
  );
}
