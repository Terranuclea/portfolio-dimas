"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { profile } from "@/content/profile";
import TechText from "./TechText";

const GATE_KEY = "dsa-gate-v1";

/** Shared drafting behaviour for every instance of the wordmark. */
const TECH = {
  fontWeight: 900,
  letterSpacing: -0.05,
  align: "center" as const,
  accentColor: "#b8353f",
  reveal: "letter" as const,
  reach: 190,
  softness: 0.72,
  dashLength: 3,
  dashGap: 2.5,
  strokeWidth: 1.4,
  specks: 12,
  selection: true,
  labels: true,
  draggable: true,
  bounce: 0.42,
  clickKick: true,
  guides: true,
  sweep: true,
  speed: 0.9,
};

export default function Hero() {
  const rootRef = useRef<HTMLElement>(null);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || sessionStorage.getItem(GATE_KEY) === "1") {
      setArmed(true);
    }

    if (reduced) return;

    let tl: gsap.core.Timeline | null = null;
    let safety = 0;

    const play = () => {
      setArmed(true);
      tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(
        ".hero-figure",
        { yPercent: 8, opacity: 0, scale: 0.97, duration: 1.2, ease: "power2.out" },
        0
      )
        .from(".hero-nav > *", { y: -14, opacity: 0, duration: 0.6, stagger: 0.06 }, 0.1)
        .from(".hero-caption > *", { y: 10, opacity: 0, duration: 0.6, stagger: 0.08 }, 0.35)
        .from(".hero-meta .col", { y: 14, opacity: 0, duration: 0.6, stagger: 0.08 }, 0.4);

      // A backgrounded tab throttles rAF, which would freeze these tweens mid-flight
      // and leave the portrait and caption invisible. Force the end state.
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

        <h1 className="sr-only">Dimas Syailendra Azis — Geophysical Engineer</h1>

        <div className="hero-name">
          <div className="hero-tech hero-tech--wide">
            {armed && (
              <TechText
                {...TECH}
                text="DIMAS SYAILENDRA"
                fontSize={260}
                intro="metrics"
                introDuration={1.7}
              />
            )}
          </div>

          <div className="hero-tech hero-tech--stack">
            {armed && (
              <>
                <TechText
                  {...TECH}
                  labels={false}
                  text="DIMAS"
                  fontSize={200}
                  intro="metrics"
                  introDuration={1.5}
                />
                <TechText
                  {...TECH}
                  labels={false}
                  text="SYAILENDRA"
                  fontSize={200}
                  intro="metrics"
                  introDuration={1.6}
                />
              </>
            )}
          </div>

          <div className="hero-caption mono-sm">
            <span>Fig. 01 — Dimas Syailendra Azis</span>
            <span className="faint">Geophysical engineer</span>
          </div>
        </div>

        <div className="hero-base">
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

          <div className="hero-meta">
            <div className="col">
              <span className="mono">Geophysical engineering — UPN Veteran Yogyakarta</span>
              <span className="mono-sm faint">Central Java, Indonesia · Est. 2026</span>
            </div>
            <div className="col" style={{ alignItems: "flex-end", textAlign: "right" }}>
              <span className="mono-sm faint">Scroll</span>
              <span className="scroll-cue">
                <span className="line" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
