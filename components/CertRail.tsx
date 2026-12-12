"use client";

import { useEffect, useRef, useState } from "react";
import { certifications, profile, type Certification } from "@/content/profile";

const FRAMES = ["black", "white", "wood", "black", "signal", "white", "wood", "black", "white"];

export default function CertRail() {
  const scroller = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<Certification | null>(null);

  /* drag-to-scroll along the rail */
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;

    let down = false;
    let startX = 0;
    let startLeft = 0;

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      down = true;
      startX = e.clientX;
      startLeft = el.scrollLeft;
      delete el.dataset.dragged;
      el.classList.add("dragging");
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 5) el.dataset.dragged = "1";
      el.scrollLeft = startLeft - dx;
    };
    const onUp = () => {
      down = false;
      el.classList.remove("dragging");
    };

    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);

    return () => {
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, []);

  /* modal: escape + scroll lock */
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [active]);

  const tilt = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `rotate(${(x * 3.4).toFixed(2)}deg) translateY(-6px)`;
    const frame = el.querySelector(".frame") as HTMLElement | null;
    if (frame) {
      frame.style.transform = `perspective(720px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg)`;
    }
  };

  const reset = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    el.style.transform = "";
    const frame = el.querySelector(".frame") as HTMLElement | null;
    if (frame) frame.style.transform = "";
  };

  return (
    <section id="credentials" className="section rail-section hair-top">
      <div className="eyebrow-row">
        <span className="mono num">03</span>
        <span className="mono">Credentials</span>
        <span className="mono faint" style={{ marginLeft: "auto" }}>
          {certifications.length} plates · verified from LinkedIn
        </span>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 24,
          flexWrap: "wrap",
          marginTop: 30,
          marginBottom: "clamp(28px, 4vw, 54px)",
        }}
      >
        <h2 className="statement" style={{ maxWidth: "20ch" }}>
          Nine credentials, hung where you can reach them
          <span className="signal">.</span>
        </h2>
        <p className="mono-sm faint" style={{ maxWidth: "26ch", lineHeight: 1.7 }}>
          Drag or swipe the rail to move along the wall. Tap or click a frame to lift it
          and read the label on the back.
        </p>
      </div>

      <div className="rail-wrap">
        <div className="rail" />
        <div className="wall-scroll" ref={scroller}>
          {certifications.map((c, i) => (
            <div
              key={c.id}
              className="hang"
              onMouseMove={tilt}
              onMouseLeave={reset}
            >
              <svg className="wires" viewBox="0 0 100 18" preserveAspectRatio="none" aria-hidden="true">
                <path d="M50 1 Q30 12 11 18" fill="none" />
                <path d="M50 1 Q70 12 89 18" fill="none" />
                <circle className="hook-dot" cx="50" cy="1.4" r="1.5" />
                <circle className="eyelet" cx="11" cy="18" r="1.4" />
                <circle className="eyelet" cx="89" cy="18" r="1.4" />
              </svg>
              <div className={`frame ${FRAMES[i % FRAMES.length]}`}>
                <div className="canvas">
                  <div className="cert-plate">
                    P.{String(i + 1).padStart(2, "0")} — {c.issued}
                  </div>
                  <div>
                    <div className="cert-iss">{c.issuer}</div>
                    <div className="cert-short" style={{ marginTop: 10 }}>
                      {c.short}
                    </div>
                  </div>
                  <div>
                    <div className="cert-rule" style={{ marginBottom: 8 }} />
                    <div className="cert-yr">
                      {c.credentialId ? c.credentialId.slice(0, 14) : "Credential verified"}
                    </div>
                  </div>
                  <span className="light" aria-hidden="true" />
                </div>
              </div>
              <button
                type="button"
                className="hit"
                aria-label={`Read credential: ${c.short} from ${c.issuer}`}
                onClick={(e) => {
                  const el = scroller.current;
                  if (el?.dataset.dragged) {
                    e.preventDefault();
                    delete el.dataset.dragged;
                    return;
                  }
                  setActive(c);
                }}
              />
              <span className="tag">
                {c.issued} · {c.discipline}
              </span>
            </div>
          ))}
        </div>
      </div>

      {active ? (
        <div
          className="cert-modal"
          role="dialog"
          aria-modal="true"
          aria-label={`${active.short} — ${active.issuer}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setActive(null);
          }}
        >
          <div className="cert-sheet">
            <div className="eyebrow-row" style={{ paddingBottom: 14 }}>
              <span className="mono num">
                P.{String(certifications.findIndex((c) => c.id === active.id) + 1).padStart(2, "0")}
              </span>
              <span className="mono">{active.discipline}</span>
              <button
                type="button"
                onClick={() => setActive(null)}
                className="mono"
                style={{
                  marginLeft: "auto",
                  background: "none",
                  border: "1px solid var(--ink)",
                  padding: "7px 12px",
                  cursor: "pointer",
                  color: "var(--ink)",
                }}
                autoFocus
              >
                Close ✕
              </button>
            </div>

            <div className="mono faint" style={{ marginTop: 22 }}>
              {active.issuer}
            </div>
            <h3
              className="statement"
              style={{ fontSize: "clamp(22px, 2.6vw, 34px)", marginTop: 10, lineHeight: 1.1 }}
            >
              {active.title}
            </h3>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, minmax(0,1fr))",
                gap: "0 24px",
                marginTop: 26,
              }}
            >
              <div className="spec-row" style={{ gridTemplateColumns: "92px 1fr" }}>
                <span className="mono-sm faint">Issued</span>
                <span style={{ fontSize: 14 }}>{active.issued}</span>
              </div>
              <div className="spec-row" style={{ gridTemplateColumns: "92px 1fr" }}>
                <span className="mono-sm faint">Expires</span>
                <span style={{ fontSize: 14 }}>{active.expires ?? "No expiry"}</span>
              </div>
              <div
                className="spec-row"
                style={{ gridTemplateColumns: "92px 1fr", gridColumn: "1 / -1" }}
              >
                <span className="mono-sm faint">Credential</span>
                <span className="mono" style={{ fontSize: 11, wordBreak: "break-all" }}>
                  {active.credentialId ?? "Issued without public ID"}
                </span>
              </div>
            </div>

            {active.description ? (
              <p className="lede" style={{ marginTop: 22, fontSize: 15 }}>
                {active.description}
              </p>
            ) : null}

            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 22 }}>
              {active.skills.map((s) => (
                <span
                  key={s}
                  className="mono-sm"
                  style={{
                    border: "1px solid var(--hair)",
                    padding: "6px 10px",
                    color: "var(--ink-soft)",
                  }}
                >
                  {s}
                </span>
              ))}
            </div>

            <a
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="mono"
              style={{
                display: "inline-block",
                marginTop: 26,
                color: "var(--ink)",
                textDecoration: "none",
                borderBottom: "1px solid var(--ink)",
                paddingBottom: 3,
              }}
            >
              Verify on LinkedIn ↗
            </a>
          </div>
        </div>
      ) : null}
    </section>
  );
}
