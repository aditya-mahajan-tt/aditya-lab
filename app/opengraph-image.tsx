import { tagline } from "@/data/positioning";
import { ogCard, ogSize } from "@/lib/ogCard";

export const size = ogSize;
export const contentType = "image/png";

/** PLAN.md Phase 7 — verify this in the LinkedIn and X preview inspectors before launch. */
export default function OpengraphImage() {
  return ogCard("ADITYA LAB", tagline.toUpperCase(), "BUILD · EXPERIMENT · ITERATE");
}
