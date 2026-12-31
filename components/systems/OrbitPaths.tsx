import { orbitPaths, phaseNames } from "@/data/orbit";
import type { Workflow } from "@/data/workflowSchema";
import { PathSelector } from "@/components/ui/PathSelector";
import { nodeLabel } from "./workflowSteps";
import "./orbit.css";

const symbols = {
  input: (
    <>
      <circle r="30" strokeDasharray="1 5" />
      <path d="M-22 -12v-10h10 M22 -12v-10h-10 M-22 12v10h10 M22 12v10h-10" />
      <path strokeWidth="1.6" d="M-10 -10h20v5h-20zm0 10h20v5h-20zm0 10h20" />
    </>
  ),
  agent: (
    <>
      <circle r="24" stroke="var(--color-text-muted)" />
      <g transform="rotate(-32)">
        <ellipse rx="45" ry="15" />
        <ellipse rx="41" ry="12" strokeDasharray="1 3" />
        <circle cx="45" r="2.5" fill="currentColor" />
      </g>
      <circle r="20" fill="var(--color-bg)" stroke="none" />
      <path strokeWidth="1.6" d="M0 -12 11 -6V6L0 12 -11 6V-6Z M-11 -6 0 0 11 -6M0 0V12" />
    </>
  ),
  human: (
    <>
      <circle r="43" strokeDasharray="1 4" />
      <circle r="34" opacity=".45" />
      <circle r="29" fill="var(--color-accent-glow)" />
      <circle r="3" cy="-34" fill="currentColor" className="signal-glow" />
      <circle cy="-6" r="5" strokeWidth="1.6" />
      <path d="M-10 11a10 10 0 0120 0" strokeWidth="1.6" />
    </>
  ),
  result: (
    <>
      <path d="M0-31 31 0 0 31-31 0Z" />
      <path d="M0 -36 36 0 0 36 -36 0Z" strokeDasharray="1 5" />
      <circle r="12" strokeWidth="1.6" />
      <path strokeWidth="1.6" d="M-6 0 -2 4 7 -5" />
    </>
  ),
};

function Thread() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 300 60"
      preserveAspectRatio="none"
      className="orbit-thread"
      fill="none"
    >
      <path d="M0 30 C38 -3 75 63 113 30 S200 5 236 30 S280 42 300 30" opacity=".42" />
      <path
        d="M0 30 C40 55 80 4 120 30 S185 54 231 30 S275 12 300 30"
        strokeDasharray="2 4"
        opacity=".6"
      />
      <path d="M0 30H300" opacity=".85" />
      <path d="M0 30H300" className="orbit-pulse" pathLength="100" />
    </svg>
  );
}

export function OrbitPaths({
  workflow,
  showDetails = false,
}: {
  workflow: Workflow;
  showDetails?: boolean;
}) {
  return (
    <PathSelector
      name="orbit"
      legend="Choose an ORBIT workflow"
      initial={2}
      options={orbitPaths.map((path) => ({
        label: path.name,
        short: path.short,
        content: (
          <>
            <p className="text-[length:var(--text-lg)]">{path.lead}</p>
            <ol className="orbit-flow">
              {path.steps.map(([kind, role, title, body], i) => (
                <li key={kind} data-step={kind}>
                  {i < path.steps.length - 1 && <Thread />}
                  <svg
                    aria-hidden="true"
                    className="orbit-symbol"
                    viewBox="-55 -55 110 110"
                    stroke="currentColor"
                    fill="none"
                  >
                    {symbols[kind]}
                  </svg>
                  <div>
                    <p className="label">
                      0{i + 1} &nbsp; / &nbsp; {role}
                    </p>
                    <h3 className="my-1 text-[length:var(--text-lg)]">{title}</h3>
                    <p className="mx-auto text-sm text-text-muted md:max-w-[29ch] md:px-2">
                      {body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="text-sm text-text-muted">
              <strong className="mr-2 font-medium text-text">{path.rule}</strong> {path.exception}
            </p>
            {showDetails && (
              <div className="flex flex-wrap gap-x-8">
                {path.phases.map((phase) => (
                  <details key={phase} className="lab-disclosure open:w-full">
                    <summary>{phaseNames[phase]}</summary>
                    <dl className="mb-6 space-y-4">
                      {workflow.nodes
                        .filter((n) => n.phase === phase)
                        .map((n) => (
                          <div key={n.id} className="grid gap-2 md:grid-cols-[1fr_2fr]">
                            <dt className="label">{nodeLabel(n)}</dt>
                            <dd className="prose-lab text-sm text-text-muted">{n.detail}</dd>
                          </div>
                        ))}
                    </dl>
                  </details>
                ))}
              </div>
            )}
          </>
        ),
      }))}
    />
  );
}
