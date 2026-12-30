import Link from "next/link";
import { education } from "@/data/education";
import { formatRange } from "@/lib/utils/formatDate";

/** One column per institution: the degree first, then what he led or won there. */
export function EducationPanel() {
  return (
    <div className="mt-8 grid gap-x-12 gap-y-12 lg:grid-cols-2">
      {education.map((entry) => (
        <article key={entry.id} aria-labelledby={`school-${entry.id}`}>
          <p className="label">{formatRange(entry.start, entry.end)}</p>
          <h3 id={`school-${entry.id}`} className="mt-3 text-[length:var(--text-xl)]">
            {entry.shortName}
          </h3>
          <p className="mt-1 text-text-muted">
            {entry.program}
            {entry.location && ` · ${entry.location}`}
          </p>
          {entry.note && <p className="mt-3 text-sm text-accent">{entry.note}</p>}

          {entry.activities.map((activity) => (
            <section key={activity.title} className="mt-6 border-t border-border-strong pt-5">
              <h4 className="text-[length:var(--text-lg)]">{activity.title}</h4>
              <p className="text-sm text-text-muted">{activity.role}</p>
              <dl className="mt-4 space-y-3">
                {activity.results.map((result) => (
                  <div key={result.label} className="grid grid-cols-[6rem_1fr] items-baseline gap-4">
                    <dt className="font-mono text-accent">{result.value}</dt>
                    <dd className="text-sm leading-relaxed text-text-muted">{result.label}</dd>
                  </div>
                ))}
              </dl>
              {activity.href && (
                <Link
                  href={activity.href}
                  className="mt-2 inline-flex min-h-11 items-center text-sm text-accent hover:underline"
                >
                  Read the case study →
                </Link>
              )}
            </section>
          ))}
        </article>
      ))}
    </div>
  );
}
