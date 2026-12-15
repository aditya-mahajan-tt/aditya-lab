import type { ReactNode } from "react";
import type { Subject } from "./cloud";
import { Instrument } from "./Instrument";

export function SurveyHeader({ subject, children }: { subject: Subject; children: ReactNode }) {
  return (
    <div className="grid items-center gap-x-10 gap-y-4 md:grid-cols-[1.3fr_1fr]">
      <div>{children}</div>
      <div className="mx-auto w-full max-w-[320px] md:max-w-none">
        <Instrument subject={subject} />
      </div>
    </div>
  );
}
