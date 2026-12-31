import { turbotorkAgentStages } from "@/data/systems";
import { PathSelector } from "@/components/ui/PathSelector";

export function AgentPipeline() {
  return (
    <div>
      <h3 className="label mb-3" id="agent-pipeline">
        Agent Pipeline
      </h3>
      <PathSelector
        name="pipeline"
        legend="Agent pipeline"
        initial={2}
        options={turbotorkAgentStages.map((stage) => ({
          label: stage.label,
          content: <p className="min-h-20 text-text-muted">{stage.detail}</p>,
        }))}
      />
    </div>
  );
}
