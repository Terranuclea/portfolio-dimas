"use client";

import { useEffect, useRef, useState } from "react";

const SECTIONS = [
  { id: "top", label: "Field" },
  { id: "field", label: "Profile" },
  { id: "education", label: "Education" },
  { id: "credentials", label: "Credentials" },
  { id: "capability", label: "Capability" },
  { id: "contact", label: "Contact" },
];

const ROW = 30;

/**
 * One orange dot for the whole page. It sits at the section the reader is in and
 * travels to the next one as they scroll, so the accent marks the place rather
 * than punctuating every sentence.
 */
export default function SectionDot() {
  const [active, setActive] = useState(0);
  const frame = useRef(0);

  useEffect(() => {
    const targets = SECTIONS.map((s) => document.getElementById(s.id));

    const read = () => {
      frame.current = 0;
      const line = window.innerHeight * 0.38;
      let next = 0;
      targets.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top <= line) next = i;
      });
      // The last section can be too short to ever cross the line; the page end wins.
      const atEnd = window.innerHeight + window.scrollY >= document.body.scrollHeight - 4;
      setActive(atEnd ? SECTIONS.length - 1 : next);
    };

    const onScroll = () => {
      if (frame.current) return;
      frame.current = requestAnimationFrame(read);
    };

    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      if (frame.current) cancelAnimationFrame(frame.current);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <nav className="secdots" aria-label="Sections">
      <span className="secdot" style={{ transform: `translateY(${active * ROW + ROW / 2 - 3.5}px)` }} aria-hidden="true" />
      {SECTIONS.map((s, i) => (
        <a
          key={s.id}
          href={`#${s.id}`}
          data-active={i === active}
          aria-current={i === active ? "true" : undefined}
          style={{ height: ROW }}
        >
          <span className="lbl">{s.label}</span>
          <span className="tick" aria-hidden="true" />
        </a>
      ))}
    </nav>
  );
}
