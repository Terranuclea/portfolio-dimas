// The credentials wall on the wall-rail: one framed print per certificate.
// Data is content/profile.ts (verified LinkedIn export). Images live in public/img/certs:
// manifest.json (scripts/ingest-certs.py) records the photo's pixel size, so the rail sizes each
// frame to the artwork. A certificate with no photo yet falls back to its generated plate.
import fs from "node:fs";
import path from "node:path";
import type { PictureRailItem } from "@/components/ui/picture-rail-gallery";
import { certifications } from "./profile";

const DIR = path.join(process.cwd(), "public", "img", "certs");
const MANIFEST = path.join(DIR, "manifest.json");
/** The export is served from a sub-path, so every file URL carries the prefix. */
const BASE = "/portfolio-dimas";
/** Shape of the generated plate, used for any certificate still without a photo. */
const PLATE_ASPECT = 4 / 5;
const FRAMES = ["black", "oak", "white"] as const;
const DISCIPLINE: Record<string, string> = {
  geoscience: "Geoscience",
  ai: "AI",
  data: "Data",
  safety: "Safety",
};

type Shot = { file: string; w: number; h: number };

function shots(): Record<string, Shot> {
  try {
    const parsed: unknown = JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
    if (parsed && typeof parsed === "object") return parsed as Record<string, Shot>;
  } catch {
    // No manifest yet: every certificate falls back to its plate.
  }
  return {};
}

export function certWallItems(): PictureRailItem[] {
  const found = shots();
  return certifications.map((cert, i) => {
    const shot = found[cert.id];
    const image = shot?.file ? `${BASE}/img/certs/${shot.file}` : `${BASE}/img/certs/${cert.id}.png`;
    return {
      id: cert.id,
      title: cert.short,
      artist: cert.issuer,
      year: cert.issued,
      image,
      aspect: shot && shot.w > 0 && shot.h > 0 ? shot.w / shot.h : PLATE_ASPECT,
      frame: FRAMES[i % FRAMES.length]!,
      mat: i % 3 === 0,
      tag: DISCIPLINE[cert.discipline] ?? "",
      details: [
        cert.issuer,
        cert.issued + (cert.expires ? ` — ${cert.expires}` : ""),
        cert.credentialId ? `Credential ID ${cert.credentialId}` : "",
        cert.skills.join(", "),
      ].filter(Boolean) as string[],
    };
  });
}
