import { ExplainerPlayer } from "./ExplainerPlayer";
import { getExplainer, type ExplainerSlug } from "@/data/explainers";

export function ProjectExplainer({ slug }: { slug: ExplainerSlug }) {
  const { title, duration, poster, src, captions, transcript } = getExplainer(slug);
  return (
    <div className="mt-6 min-w-0 md:col-start-2 md:row-span-2 md:row-start-1 md:mt-0 md:self-center">
      <div className="label mb-3 flex items-center justify-between">
        <span className="text-accent">Watch {title}</span>
        <span>{duration}</span>
      </div>
      <ExplainerPlayer title={title} src={src} poster={poster} captions={captions} />
      <div className="relative text-sm text-text-muted">
        <details suppressHydrationWarning>
          <summary className="min-h-11 w-fit cursor-pointer content-center hover:text-accent">
            Read transcript
          </summary>
          <div className="space-y-3 leading-relaxed text-text">
            {transcript.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
        </details>
        <a
          className="absolute top-0 right-0 inline-flex min-h-11 items-center hover:text-accent"
          href={src}
        >
          Open video ↗
        </a>
      </div>
    </div>
  );
}
