import Image from "next/image";
import { journey, repairTimes, tactics } from "@/data/journey";

export function ProjectEvidence({ slug }: { slug: string }) {
  if (slug === "turbotork")
    return (
      <figure className="border-y border-border-strong py-7">
        <figcaption className="text-[length:var(--text-xl)]">{journey.chartTitle}</figcaption>
        <p className="mt-2 text-sm text-text-muted">{journey.chartNote}</p>
        {repairTimes.map(({ label, reduction, after }) => (
          <div key={label} className="mt-8">
            <p className="flex items-baseline justify-between gap-4">
              {label}
              <strong className="font-mono text-accent">{reduction}% less</strong>
            </p>
            <div className="my-3 h-2 bg-border" aria-hidden="true">
              <div className="h-full bg-accent" style={{ width: reduction + "%" }} />
            </div>
            <p className="text-sm text-text-muted">{after} after the change</p>
          </div>
        ))}
      </figure>
    );
  if (slug === "mezzala")
    return (
      <fieldset className="tactics">
        <legend className="text-[length:var(--text-xl)]">{journey.formationTitle}</legend>
        <p className="mt-2 mb-4 text-sm text-text-muted">{journey.formationNote}</p>
        {tactics.map(({ shape, src, caption }, i) => (
          <div className="tactic" key={shape}>
            <input
              className="sr-only"
              id={shape}
              type="radio"
              defaultChecked={i === 0}
              name="formation"
            />
            <label htmlFor={shape}>{shape}</label>
            <figure>
              <Image
                src={src}
                priority={i === 0}
                unoptimized
                width={651}
                height={519}
                alt={shape + " against a 4-1-4-1 on the tactics board"}
              />
              <figcaption className="mt-3 text-sm text-text-muted">{caption}</figcaption>
            </figure>
          </div>
        ))}
      </fieldset>
    );
  return null;
}
