import { readFileSync } from "node:fs";
import { join } from "node:path";

const explainers = {
  mezzala: { title: "Mezzala", duration: "1:43" },
  orbit: { title: "ORBIT", duration: "1:49" },
};

export type ExplainerSlug = keyof typeof explainers;

export function getExplainer(slug: ExplainerSlug) {
  const base = `/projects/${slug}-explainer`;
  const captions = `${base}.en.vtt`;
  // Use the same words for the native caption track and the no-script transcript.
  const cues = readFileSync(join(process.cwd(), "public", captions), "utf8")
    .trim()
    .split(/\r?\n\r?\n+/)
    .slice(1)
    .map((cue) => cue.split(/\r?\n/).slice(1).join(" "));
  const transcript: string[] = [];
  let paragraph = "";
  for (const cue of cues) {
    paragraph += (paragraph ? " " : "") + cue;
    if (paragraph.length >= 160 && /[.?!]$/.test(cue)) {
      transcript.push(paragraph);
      paragraph = "";
    }
  }
  if (paragraph) transcript.push(paragraph);
  return { ...explainers[slug], src: `${base}.mp4`, poster: `${base}.jpg`, captions, transcript };
}
