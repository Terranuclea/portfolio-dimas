"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { profile } from "@/content/profile";

const GATE_KEY = "dsa-gate-v1";

export default function Hero() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    let tl: gsap.core.Timeline | null = null;
    let safety = 0;

    const play = () => {
      tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(".wordmark-row.r1 span", { yPercent: 118, duration: 1.1 })
        .from(".wordmark-row.r2 span", { yPercent: 118, duration: 1.1 }, "-=0.92")
        .from(
          ".hero-figure",
          { yPercent: 8, opacity: 0, scale: 0.97, duration: 1.2, ease: "power2.out" },
          "-=0.95"
        )
        .from(".hero-nav > *", { y: -14, opacity: 0, duration: 0.6, stagger: 0.06 }, "-=0.8")
        .from(".hero-meta .col", { y: 14, opacity: 0, duration: 0.6, stagger: 0.08 }, "-=0.6");

      // A backgrounded tab throttles rAF, which would freeze these tweens mid-flight
      // and leave the portrait and second line invisible. Force the end state.
      const settle = () => tl?.progress(1);
      safety = window.setTimeout(settle, 3200);
      const onVis = () => {
        if (document.hidden) settle();
      };
      document.addEventListener("visibilitychange", onVis);
      tl.eventCallback("onComplete", () => {
        window.clearTimeout(safety);
        document.removeEventListener("visibilitychange", onVis);
      });
    };

    const ctx = gsap.context(() => {}, root);

    if (sessionStorage.getItem(GATE_KEY) === "1") {
      play();
    } else {
      window.addEventListener("dsa:ready", play, { once: true });
    }

    return () => {
      window.removeEventListener("dsa:ready", play);
      window.clearTimeout(safety);
      tl?.kill();
      ctx.revert();
    };
  }, []);

  return (
    <section className="hero" ref={rootRef} id="top">
      <header className="hero-nav">
        <a href="#top" className="mono" aria-label="Back to top">
          DSA<span className="signal">.</span>
        </a>
        <nav className="mono">
          <a href="#field">Field</a>
          <a href="#education">Education</a>
          <a href="#credentials">Credentials</a>
          <a href="#contact">Contact</a>
        </nav>
        <a href="#contact" className="cta-ring" aria-label="Go to contact">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path d="M3 11L11 3M11 3H5M11 3V9" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </a>
      </header>

      <div className="hero-stage">
        <div className="hero-topline mono-sm">
          <span>Personnel file — 2026</span>
          <span>Geophysical engineering / geoscience R&amp;D</span>
        </div>

        <div className="hero-figure">
          <div className="plate">
            <div className="arch">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={profile.portrait} alt="Portrait of Dimas Syailendra Azis" />
            </div>
            <div className="fig-tag mono-sm">
              <span>Fig. 00</span>
              <span>{profile.alias}</span>
            </div>
          </div>
        </div>

        <div className="wordmark">
          <div className="wordmark-row r1 display">
            <span>Dimas</span>
          </div>
          <div className="wordmark-row r2 display">
            <span>Syailendra Azis</span>
          </div>
        </div>
      </div>

      <div className="hero-meta">
        <div className="col">
          <span className="mono">
            <span className="dot" style={{ marginRight: 8 }} />
            Geophysical engineering — UPN Veteran Yogyakarta
          </span>
          <span className="mono-sm faint">Central Java, Indonesia · Est. 2026</span>
        </div>
        <div className="col" style={{ alignItems: "flex-end", textAlign: "right" }}>
          <span className="mono-sm faint">Scroll</span>
          <span className="scroll-cue">
            <span className="line" />
          </span>
        </div>
      </div>
    </section>
  );
}
