// The credentials wall on the wall-rail: one framed print per certificate.
// Data is content/profile.ts (verified LinkedIn export). Images live in public/img/certs:
// a real photo when one has been dropped in, the generated plate when it has not.
import fs from "node:fs";
import path from "node:path";
import type { PictureRailItem } from "@/components/ui/picture-rail-gallery";
import { certifications } from "./profile";

const DIR = path.join(process.cwd(), "public", "img", "certs");
const EXTS = [".jpg", ".jpeg", ".png", ".webp"];
/** The export is served from a sub-path, so every file URL carries the prefix. */
const BASE = "/portfolio-dimas";
const FRAMES = ["black", "oak", "white"] as const;
const DISCIPLINE: Record<string, string> = {
  geoscience: "Geoscience",
  ai: "AI",
  data: "Data",
  safety: "Safety",
};

export function certWallItems(): PictureRailItem[] {
  return certifications.map((cert, i) => {
    const found = EXTS.map((ext) => ({ ext, file: path.join(DIR, cert.id + ext) })).find((c) =>
      fs.existsSync(c.file),
    );
    return {
      id: cert.id,
      title: cert.short,
      artist: cert.issuer,
      year: cert.issued,
      image: `${BASE}/img/certs/${cert.id}${found ? found.ext : ".png"}`,
      aspect: 4 / 5,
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
