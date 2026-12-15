import { FlightPath, type Step } from "./FlightPath";

export function ProcessDiagram({ steps }: { steps: Step[] }) {
  return <FlightPath steps={steps} title="Process" />;
}
