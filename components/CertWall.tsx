"use client";

import { useEffect, useRef, useState } from "react";
import { PictureRailGallery, type PictureRailItem } from "@/components/ui/picture-rail-gallery";

/**
 * Credentials, as a wall you walk past.
 *
 * The section is a tall track with a sticky stage, so page scroll travels the rail sideways
 * (one framed certificate per step) and then hands the page on to the next section. This is
 * the only place on the site that hijacks scroll, and it gives it straight back: the track is
 * finite, and past its end the document scrolls normally.
 *
 * The gallery stays interactive - a click or a swipe takes the frame for a moment, and the
 * scroll drives again 2.6s later.
 *
 * The wall arrives instead of appearing: the stage slides in from the right and the rail's brush
 * sweeps left behind it (see `nudge` in picture-rail-gallery.tsx), the first time the section
 * comes into view.
 */
export default function CertWall({ items }: { items: PictureRailItem[] }) {
  const track = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);
  const [arrived, setArrived] = useState(false);
  const [nudge, setNudge] = useState(0);
  const [index, setIndex] = useState(0);
  const manual = useRef(0);
  const shown = useRef(0);
  const [reduced, setReduced] = useState(false);
  // The rail hands the detail view to the visitor only while the wall is on screen: a fixed,
  // full-screen dialog left open would float over the rest of the page and eat its clicks.
  const [inView, setInView] = useState(false);

  // Arrival: one observer on the section, then the stage stays where it landed. The timer is the
  // floor - a wall that never reveals is worse than one that does not slide.
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        io.disconnect();
        setArrived(true);
        setNudge((n) => n + 1);
      },
      { threshold: 0.05 },
    );
    io.observe(el);
    const floor = window.setTimeout(() => setArrived(true), 2500);
    return () => {
      io.disconnect();
      window.clearTimeout(floor);
    };
  }, []);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => setInView(entries.some((e) => e.isIntersecting)), { rootMargin: "10% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(media.matches);
    const onPref = () => setReduced(media.matches);
    media.addEventListener("change", onPref);
    if (media.matches) return () => media.removeEventListener("change", onPref);

    let raf = 0;
    let queued = false;
    const last = items.length - 1;

    const measure = () => {
      queued = false;
      const box = el.getBoundingClientRect();
      const span = box.height - window.innerHeight;
      const p = span > 0 ? Math.min(1, Math.max(0, -box.top / span)) : 0;
      // Frozen while the visitor is holding a frame; the story takes the pen back after that.
      if (performance.now() < manual.current) return;
      const next = Math.round(p * last);
      if (next !== shown.current) {
        shown.current = next;
        setIndex(next);
      }
    };

    const onScroll = () => {
      if (queued) return;
      queued = true;
      raf = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      media.removeEventListener("change", onPref);
    };
  }, [items.length]);

  return (
    <section id="credentials" className="section hair-top" ref={section}>
      <div className="eyebrow-row">
        <span className="mono num">04</span>
        <span className="mono">Credentials</span>
        <span className="mono-sm faint spec-end">{items.length} certificates</span>
      </div>

      <div className="certwall-track" ref={track}>
        <div className="certwall-stage" data-in={arrived ? "1" : "0"}>
          <PictureRailGallery
            className="rlg"
            items={items}
            eyebrow="Hang the wall"
            caption="One print per certificate. Scroll to travel the rail."
            active={index}
            onActiveChange={(next) => {
              if (typeof next !== "number") return;
              manual.current = performance.now() + 2600;
              shown.current = next;
              setIndex(next);
            }}
            labels={{ front: "Certificate", back: "Details", close: "Close", open: "Lift to view" }}
            forceCarousel={!reduced}
            openable={inView}
            scale={2.4}
            nudge={nudge}
            // Nine frames the size of a poster: 1x raster and no per-frame blurred contact shadow.
            // The lift is a moment of tilt, not a reason to repaint the whole wall twice over.
            supersample={1}
            shadow={false}
            // A full lift pulls the print off its wires and the lamp sweeps the wall as the active
            // frame changes. A third of it reads as the rail, not as a flash.
            lift={0.34}
            lamp={0.4}
          />
        </div>
      </div>

      <p className="mono-sm faint certwall-note">
        One print per certificate, photographed. Click a frame to read the record on the back.
      </p>
    </section>
  );
}
