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
 */
export default function CertWall({ items }: { items: PictureRailItem[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const manual = useRef(0);
  const shown = useRef(0);
  const [reduced, setReduced] = useState(false);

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
    <section id="credentials" className="section hair-top">
      <div className="eyebrow-row">
        <span className="mono num">04</span>
        <span className="mono">Credentials</span>
        <span className="mono-sm faint spec-end">{items.length} certificates</span>
      </div>

      <div className="certwall-track" ref={track}>
        <div className="certwall-stage">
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
            scale={2.4}
          />
        </div>
      </div>

      <p className="mono-sm faint certwall-note">
        Plates drawn from the credential record where a photo of the certificate is not in the
        frame yet. Click a frame to read the label on the back.
      </p>
    </section>
  );
}
