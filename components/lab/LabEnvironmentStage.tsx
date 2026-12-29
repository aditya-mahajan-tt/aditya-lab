"use client";

import { ChapterHeading } from "@/components/navigation/ChapterHeading";
import { useEffect, useState } from "react";
import { journey } from "@/data/journey";
import { stations } from "@/data/stations";
import { Instrument } from "@/components/cosmos/Instrument";
import { StationsFallback } from "./StationsFallback";

export function LabEnvironmentStage() {
  const [index, select] = useState(0);
  const [interactive, enable] = useState(false);
  useEffect(() => enable(true), []);
  const current = stations[index];
  if (!current) return null;

  return (
    <div className="container-lab">
      <ChapterHeading href="/lab" />
      <h1 id="lab-env-heading" className="text-[length:var(--text-3xl)]">
        {journey.labTitle}
      </h1>
      <p className="prose-lab mt-4 text-text-muted">{journey.labIntro}</p>
      <div className="mt-10 grid items-center gap-8 lg:grid-cols-[1.18fr_1fr] lg:gap-16">
        <div className="relative">
          <Instrument subject={current.id} />
          <div className="flex items-center justify-between gap-2 border-y border-border py-3">
            {interactive && (
              <button
                type="button"
                className="station-step"
                disabled={index === 0}
                aria-label="Previous station"
                onClick={() => select(index - 1)}
              >
                ←
              </button>
            )}
            <p className="text-center font-mono text-xs uppercase tracking-widest">
              <span className="mr-2 text-accent">0{index + 1}</span>
              {current.label}
            </p>
            {interactive && (
              <button
                type="button"
                className="station-step"
                disabled={index === stations.length - 1}
                aria-label="Next station"
                onClick={() => select(index + 1)}
              >
                →
              </button>
            )}
          </div>
          {interactive && (
            <p
              className="mt-4 min-h-[6lh] text-text-muted sm:min-h-[4lh]"
              aria-live="polite"
              aria-atomic="true"
            >
              <span className="sr-only">{current.label}. </span>
              {current.example}
            </p>
          )}
        </div>
        <StationsFallback highlightedId={current.id} onPreview={select} interactive={interactive} />
      </div>
    </div>
  );
}
