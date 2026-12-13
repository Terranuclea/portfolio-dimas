# Dimas Syailendra Azis — Portfolio

Personal site for **Dimas Syailendra Azis** (Allen) — geophysical engineering student at
UPN Veteran Yogyakarta, working across geoscience R&D, geospatial technology, AI and
embedded systems, with an energy-exploration and geothermal focus.

**Live:** https://terranuclea.github.io/portfolio-dimas/

---

## Design

Editorial / technical-drawing language:

- Warm bone paper (`#f2eee8`), ink (`#14110f`), one signal red (`#ff4a2e`), blueprint
  hairline red (`#b8353f`).
- Archivo (display) + JetBrains Mono (technical annotation).
- Dashed construction guides, plate numbers, figure captions, dimension-style rules.
- Giant display wordmark with a bordered portrait plate overlapping its top edge.

Motion:

- **Preloader** — dashed guides draw in, a fan of nine certificate plates spreads and
  collapses, counter runs to 100, then the whole plate zooms through into the hero.
  Skipped on repeat visits (`sessionStorage`) and under `prefers-reduced-motion`.
- **Hero** — masked line reveals, portrait and meta fade up.
- **Credentials** — frames hang from a rail on wires; hover tilts the frame and switches
  on a picture light; drag or swipe the rail; tap a frame for the full credential record.
- **Field band** — a WebGL fragment shader draws an animated topographic contour field
  (synthetic, labelled as such). Falls back to a CSS hatch pattern without WebGL, renders
  a single static frame under reduced motion, and pauses when offscreen.

## Content integrity

All copy and data come from `content/profile.ts`, which is derived from a verified scrape
of the public LinkedIn profile (`linkedin_profile.json`, 2026-12-12). Nothing is invented:

- 9 certifications with real issuers, issue dates, credential IDs and skills.
- Education: UPN Veteran Yogyakarta (B.Eng., Geological/Geophysical Engineering) and
  SMAN 15 Surabaya.
- No experience, projects, publications or honours are claimed — the profile has none.

## Stack

- Next.js 16 (App Router, static export) + React 19 + TypeScript
- Tailwind CSS v4 (used for layout utilities only; the design system is hand-written CSS)
- GSAP for the preloader and hero timeline
- Raw WebGL for the contour field (no Three.js)
- Hosted free on GitHub Pages, deployed by GitHub Actions on push to `main`

## Develop

```bash
npm install
npm run dev      # http://localhost:3000/portfolio-dimas/
npm run build    # static export to ./out
```

Note: `basePath` is `/portfolio-dimas` because the site is served from a project page.

## Structure

```
app/            layout, page, design system (globals.css)
components/     Preloader, Hero, Ticker, FieldBand, About, Education,
                CertRail, Skills, Contact
content/        profile.ts — verified data only
public/img/     portrait
.github/        GitHub Pages workflow
```

## Deploy

Push to `main`. The workflow in `.github/workflows/deploy.yml` builds the static export and
publishes it to GitHub Pages.


## Credentials wall

The credentials section is a picture-rail gallery (`components/ui/picture-rail-gallery.tsx`)
pinned in a sticky stage: `components/CertWall.tsx` maps scroll progress inside the section to
the frame on the rail, so the wall travels sideways and then the page continues.

Frames show the real certificate photograph, sized to the artwork: `manifest.json` records the
pixel size of each photo and `content/certWall.ts` turns that into the frame's aspect ratio, so
nothing is cropped or letterboxed. A certificate with no photo yet falls back to a generated
plate. To replace or add photos (named by certificate id, by wall order `01.jpg`…, or by title):

```bash
python3 scripts/ingest-certs.py ~/Downloads/certs   # trim, keep aspect, cap 1200px, WebP q80
npm run build
```

The wall arrives instead of appearing: the stage slides in from the right when the section
reaches the viewport and the rail's brush sweeps left behind it (`nudge` in
`components/ui/picture-rail-gallery.tsx`). It runs with `supersample={1}` and `shadow={false}`:
nine poster-sized frames at once do not need a 2x raster or nine blurred contact shadows.

Tailwind is installed for that wall only, and its preflight is deliberately not imported:
the rest of the site is hand-written CSS.
