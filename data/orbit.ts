// The short paths group related phases of the technical workflow in workflows.ts.
export const orbitHeading = "ORBIT Command Centre";
export const orbitIntro =
  "My daily planner and AI tool shortlist. ORBIT suggests one priority each day and checks tools I save from Reels before I decide what to try.";

export const orbitPaths = [
  {
    name: "Plan my day",
    short: "Plan my day",
    lead: "ORBIT proposes one priority. I decide what to do and record the result.",
    steps: [
      ["input", "Inputs", "Read deadlines", "Calendar, mail and project activity."],
      [
        "agent",
        "ORBIT",
        "Suggest one priority",
        "Start with a task that takes 25 minutes or less.",
      ],
      ["human", "Aditya", "Do the work", "Log the result or replace the commitment."],
      ["result", "Review", "Check progress", "Compare the result with the evidence that evening."],
    ],
    rule: "If I postpone it twice",
    exception: "ORBIT suggests a smaller step. After the third delay, it waits for my decision.",
    phases: ["A"],
  },
  {
    name: "Start a project",
    short: "New project",
    lead: "New ideas go through six questions before they get a place on the active list.",
    steps: [
      ["input", "Input", "Capture an idea", "A new repository or an idea on the dashboard."],
      ["agent", "ORBIT", "Ask six questions", "What problem does it solve? Why now?"],
      [
        "human",
        "Aditya",
        "Choose a trade-off",
        "If all three slots are full, pause a project or log an override to start.",
      ],
      ["result", "Result", "Set the next action", "Define what done means for an active project."],
    ],
    rule: "If there’s no room",
    exception: "The idea stays in the inbox until a slot opens or I make an exception.",
    phases: ["B"],
  },
  {
    name: "Check AI tools",
    short: "AI tools",
    lead: "The agent that finds a tool can’t install it. I approve each trial.",
    steps: [
      ["input", "Input", "Saved Reels", "Every three days, ORBIT checks for new saves."],
      [
        "agent",
        "ORBIT",
        "Verify tools",
        "Check claims against public records and build a shortlist.",
      ],
      ["human", "Aditya", "Approve a trial?", "I can approve, reject or defer each tool."],
      [
        "result",
        "If approved",
        "Scan before install",
        "A separate run scans the tool before a sandbox trial.",
      ],
    ],
    rule: "If a scan flags a tool",
    exception: "The installer pauses and explains why. I can drop the tool or record an override.",
    phases: ["C", "D"],
  },
] as const;
export const phaseNames = {
  A: "Daily and weekly reviews",
  B: "Project intake",
  C: "How tools are verified",
  D: "Approval and installation",
};
