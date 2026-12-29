"use client";

import { ChapterHeading } from "@/components/navigation/ChapterHeading";
import Link from "next/link";
import { useEffect, useState } from "react";
import { journey } from "@/data/journey";
import { loopSteps, stations } from "@/data/stations";
import { Instrument } from "@/components/cosmos/Instrument";
import { MiniBrain } from "@/components/thinking/MiniBrain";
import { StationsFallback } from "./StationsFallback";

export function LabEnvironmentStage() {
  const [index, select] = useState(0);
  const [interactive, enable] = useState(false);
  useEffect(() => enable(true), []);
  const current = stations[index];
  if (!current) return null;

  return (
    <div className="container-lab lab-room">
      <div className="lab-heading">
        <div>
          <ChapterHeading href="/lab" />
          <h1 id="lab-env-heading" className="text-[length:var(--text-3xl)]">
            {journey.labTitle}
          </h1>
        </div>
        <div className="lab-intro">
          <p className="lab-instruction text-text-muted">{journey.labIntro}</p>
          <Link
            href={`/thinking#${current.steps[0]?.toLowerCase()}`}
            data-cursor="interact"
            className="lab-brain"
          >
            <MiniBrain
              stepCount={loopSteps.length}
              active={current.steps.map((step) => loopSteps.indexOf(step))}
            />
            <span>{journey.thinkingLink} →</span>
          </Link>
        </div>
      </div>
      <div className="lab-layout">
        <div className="lab-preview">
          <Instrument subject={current.id} />
          <div className="station-controls">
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
              <span className="mr-2 text-accent">{current.steps.join(" + ")}</span>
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
            <p className="station-example text-text-muted" aria-live="polite" aria-atomic="true">
              <span className="sr-only">{current.label}, {current.steps.join(" and ").toLowerCase()}. </span>
              {current.example}
            </p>
          )}
        </div>
        <StationsFallback highlightedId={current.id} onPreview={select} interactive={interactive} />
      </div>
    </div>
  );
}
