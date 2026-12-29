import Link from "next/link";
import { stations, type StationId } from "@/data/stations";

// These links stay present and in the same tab order on every rendering tier.
export function StationsFallback({
  highlightedId,
  onPreview,
  interactive,
}: {
  highlightedId: StationId;
  onPreview: (index: number) => void;
  interactive: boolean;
}) {
  return (
    <ol className="station-index" data-interactive={interactive}>
      {stations.map((station, index) => (
        <li key={station.id} data-active={station.id === highlightedId} className="station-row">
          <Link
            href={station.route}
            data-cursor="interact"
            aria-label={`Open ${station.label} (${station.steps.join(" and ").toLowerCase()})`}
            onFocus={() => onPreview(index)}
            onMouseEnter={() => onPreview(index)}
            className="station-link"
          >
            <span className="station-steps">
              {station.steps.map((step) => (
                <span key={step}>{step}</span>
              ))}
            </span>
            <span className="font-medium">{station.label}</span>
            <span aria-hidden="true">↗</span>
            <span className="station-description text-sm text-text-muted">
              {station.description}
            </span>
            {!interactive && <span className="col-start-2 mt-2 text-sm">{station.example}</span>}
          </Link>
        </li>
      ))}
    </ol>
  );
}
