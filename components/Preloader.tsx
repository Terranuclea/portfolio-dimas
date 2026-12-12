"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { certifications } from "@/content/profile";

const GATE_KEY = "dsa-gate-v1";

export default function Preloader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const doneRef = useRef(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const finish = () => {
      if (doneRef.current) return;
      doneRef.current = true;
      sessionStorage.setItem(GATE_KEY, "1");
      document.body.style.overflow = "";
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

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>(".fan-card");
      const hLines = gsap.utils.toArray<HTMLElement>(".g-h");
      const vLines = gsap.utils.toArray<HTMLElement>(".g-v");
      const nodes = gsap.utils.toArray<HTMLElement>(".node");
      const counter = { v: 0 };

      const tl = gsap.timeline({ onComplete: finish });

      tl.set(cards, { rotate: 0, y: 0, opacity: 0, scale: 0.94 })
        .from(hLines, { scaleX: 0, duration: 0.8, stagger: 0.06, ease: "power2.out" }, 0)
        .from(vLines, { scaleY: 0, duration: 0.8, stagger: 0.06, ease: "power2.out" }, 0.1)
        .from(nodes, { opacity: 0, scale: 0, duration: 0.35, stagger: 0.04 }, 0.5)
        .to(".preload-word", { opacity: 1, duration: 0.5, ease: "power2.out" }, 0.15)
        .to(cards, { opacity: 1, scale: 1, duration: 0.45, stagger: 0.035, ease: "power2.out" }, 0.3)
        .to(
          cards,
          {
            rotate: (i: number) => -26 + i * 6.5,
            y: (i: number) => -16 - Math.abs(i - 4) * 5,
            duration: 1,
            stagger: 0.035,
            ease: "power3.inOut",
          },
          0.6
        )
        .to(
          counter,
          {
            v: 100,
            duration: 1.2,
            ease: "none",
            onUpdate: () => {
              if (counterRef.current)
                counterRef.current.textContent = String(Math.round(counter.v)).padStart(3, "0");
            },
          },
          0.55
        )
        .to(
          cards,
          {
            rotate: 0,
            y: 0,
            scale: 0.86,
            duration: 0.7,
            stagger: { each: 0.025, from: "center" },
            ease: "power4.inOut",
          },
          "+=0.1"
        )
        .to(".preload-word", { opacity: 0, duration: 0.35 }, "<")
        .to(".preload-meta", { opacity: 0, duration: 0.35 }, "<")
        .to(
          root,
          {
            scale: 1.45,
            opacity: 0,
            duration: 0.85,
            ease: "power4.inOut",
            onComplete: () => {
              root.style.display = "none";
            },
          },
          "-=0.15"
        );
    }, root);

    const guard = window.setTimeout(() => {
      if (!doneRef.current) {
        root.style.display = "none";
        finish();
      }
    }, 6500);

    // If the tab is backgrounded, rAF stalls — don't leave a user-facing gate stuck.
    const onVisibility = () => {
      if (document.hidden) {
        root.style.display = "none";
        finish();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      ctx.revert();
      window.clearTimeout(guard);
      document.removeEventListener("visibilitychange", onVisibility);
      document.body.style.overflow = "";
    };
  }, []);

  const cards = certifications.slice(0, 9);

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
          <span>Plate 01 — 09</span>
        </div>
        <div className="row">
          <span>
            Loading <span ref={counterRef}>000</span>
          </span>
          <span>Central Java · ID</span>
        </div>
      </div>

      <div className="plate-fan" aria-hidden="true">
        {cards.map((c, i) => (
          <div key={c.id} className={`fan-card${i === 4 ? " is-signal" : ""}`}>
            <span className="fan-num">P.{String(i + 1).padStart(2, "0")}</span>
            <span className="fan-bar" />
            <span className="fan-iss">{c.issuer}</span>
          </div>
        ))}
      </div>

      <div className="preload-word" style={{ opacity: 0 }}>
        <div className="mono" style={{ letterSpacing: "0.3em" }}>
          Dimas Syailendra Azis
        </div>
        <div className="mono-sm faint" style={{ marginTop: 8 }}>
          Geophysical Engineering
        </div>
      </div>
    </div>
  );
}
