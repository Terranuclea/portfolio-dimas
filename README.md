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

Frames show `public/img/certs/<id>.jpg` when that file exists and a generated plate when it does
not. To put the real certificate photos in:

```bash
python3 scripts/ingest-certs.py ~/Downloads/certs   # crops 4:5 -> public/img/certs/<id>.jpg
npm run build
```

Tailwind is installed for that wall only, and its preflight is deliberately not imported:
the rest of the site is hand-written CSS.
