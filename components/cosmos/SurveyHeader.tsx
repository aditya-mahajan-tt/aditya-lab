import type { ReactNode } from "react";
import type { Subject } from "./cloud";
import { Instrument } from "./Instrument";

export function SurveyHeader({
  subject,
  children,
  compact = false,
}: {
  subject: Subject;
  children: ReactNode;
  compact?: boolean;
}) {
  return (
    <div className="relative grid items-center gap-x-10 gap-y-4 md:grid-cols-[1.3fr_1fr]">
      <div>{children}</div>
      <div
        className={
          compact
            ? "w-full max-md:absolute max-md:right-0 max-md:-top-3 max-md:w-1/3 max-md:max-w-36"
            : "mx-auto w-full max-w-[320px] md:max-w-none"
        }
      >
        <Instrument subject={subject} />
      </div>
    </div>
  );
}
