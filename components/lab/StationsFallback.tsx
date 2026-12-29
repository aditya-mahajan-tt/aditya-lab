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
    <ol className="divide-y divide-border border-y border-border">
      {stations.map((station, index) => (
        <li key={station.id} data-active={station.id === highlightedId} className="station-row">
          <Link
            href={station.route}
            data-cursor="interact"
            aria-label={`Open ${station.label}`}
            onFocus={() => onPreview(index)}
            onMouseEnter={() => onPreview(index)}
            className="grid grid-cols-[auto_1fr_auto] items-baseline gap-x-5 py-4"
          >
            <span className="font-mono text-xs">0{index + 1}</span>
            <span className="font-medium">{station.label}</span>
            <span aria-hidden="true">↗</span>
            <span className="col-start-2 mt-1 text-sm text-text-muted">{station.description}</span>
            {!interactive && <span className="col-start-2 mt-2 text-sm">{station.example}</span>}
          </Link>
        </li>
      ))}
    </ol>
  );
}
