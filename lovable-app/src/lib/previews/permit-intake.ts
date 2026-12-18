// Permit Help preview: a project intake. It turns what the visitor types into a one-page
// summary and a list of questions for their own permit office. It contains no rules for any
// city or county and never says whether a permit is required.
import { orBlank, tidy } from "./text";

export type WorkType =
  | "structural"
  | "electrical"
  | "plumbing"
  | "mechanical"
  | "exterior"
  | "demolition"
  | "change-of-use";

export const WORK_TYPES: readonly { id: WorkType; label: string; question: string }[] = [
  { id: "structural", label: "Structural changes (walls, beams, foundations)", question: "Do you need engineered or stamped drawings for the structural work?" },
  { id: "electrical", label: "Electrical work", question: "Does the electrical work need its own permit, and who is allowed to apply for it?" },
  { id: "plumbing", label: "Plumbing work", question: "Does the plumbing work need its own permit, and who is allowed to apply for it?" },
  { id: "mechanical", label: "Heating, cooling or ventilation", question: "Does the heating, cooling or ventilation work need its own permit, and who is allowed to apply for it?" },
  { id: "exterior", label: "Something new outside (deck, fence, shed, addition)", question: "Which setback, height or lot-coverage limits apply to this at my address?" },
  { id: "demolition", label: "Demolition", question: "Is a separate permit needed for the demolition?" },
  { id: "change-of-use", label: "Changing how a space is used", question: "Does changing how the space is used need a zoning review?" },
];

export type WhoDoesWork = "owner" | "contractor" | "undecided";
export type Hoa = "yes" | "no" | "unsure";

export const WHO_OPTIONS: readonly { id: WhoDoesWork; label: string }[] = [
  { id: "owner", label: "I'll do the work myself" },
  { id: "contractor", label: "A contractor will do it" },
  { id: "undecided", label: "Not decided yet" },
];

export const HOA_OPTIONS: readonly { id: Hoa; label: string }[] = [
  { id: "yes", label: "Yes" },
  { id: "no", label: "No" },
  { id: "unsure", label: "Not sure" },
];

export interface PermitIntakeInput {
  location: string;
  propertyType: string;
  project: string;
  size: string;
  workTypes: WorkType[];
  who: WhoDoesWork;
  hoa: Hoa;
}

export function emptyPermitIntake(): PermitIntakeInput {
  return { location: "", propertyType: "", project: "", size: "", workTypes: [], who: "undecided", hoa: "unsure" };
}

export interface PermitIntakeResult {
  /** False until there is a location and a project description. */
  ready: boolean;
  questions: string[];
  gather: string[];
  /** Reminders that sit outside the permit office. */
  reminders: string[];
  summary: string;
}

export function buildPermitIntake(input: PermitIntakeInput): PermitIntakeResult {
  const location = tidy(input.location);
  const project = input.project.trim();
  const size = tidy(input.size);
  const picked = WORK_TYPES.filter((w) => input.workTypes.includes(w.id));

  const questions = [
    "Does this project need a permit at this address? If so, which permit or permits?",
    ...picked.map((w) => w.question),
    "What drawings or documents do you need with the application?",
    input.who === "owner"
      ? "Can I apply as the homeowner and do this work myself?"
      : input.who === "contractor"
        ? "What license or registration must my contractor have, and who should apply: me or the contractor?"
        : "Who can apply for this permit: the homeowner, a contractor, or either?",
    "What are the fees, and how long does review usually take?",
    "Which inspections are required, and at what stages?",
  ];

  const gather = [
    "The property address, and a parcel or lot number if you have one",
    "A written description of the work (the summary below is a start)",
    size === "" ? "Measurements of what you plan to build or change" : "A simple sketch showing the measurements and where the work sits on the property",
    ...(input.who === "contractor" ? ["Your contractor's name and license or registration details"] : []),
    "Photos of the area as it is now",
  ];

  const reminders: string[] = [];
  if (input.hoa === "yes") reminders.push("Your HOA's approval is separate from the permit office. Ask the HOA what it requires.");
  if (input.hoa === "unsure") reminders.push("Find out whether the property is in an HOA. Its approval would be separate from the permit office.");

  const whoLabel = WHO_OPTIONS.find((w) => w.id === input.who)?.label ?? "";
  const summary = [
    "Project summary for the permit office",
    "",
    `Location: ${orBlank(input.location, "city or county, and state")}`,
    `Property type: ${orBlank(input.propertyType, "property type")}`,
    `Size or dimensions: ${size || "[measurements]"}`,
    `Who does the work: ${whoLabel}`,
    "",
    "What I plan to do",
    project === "" ? "[describe the project]" : project,
    "",
    "Kinds of work involved",
    ...(picked.length > 0 ? picked.map((w) => `- ${w.label}`) : ["- None ticked"]),
    "",
    "My questions",
    ...questions.map((q, i) => `${i + 1}. ${q}`),
  ].join("\n");

  return { ready: location !== "" && project !== "", questions, gather, reminders, summary };
}

/** A fictional project for trying the preview. */
export const SAMPLE_PERMIT: PermitIntakeInput = {
  location: "Example City, Texas (fictional)",
  propertyType: "Single-family house",
  project: "Build a wooden deck off the back door, about 30 inches above the ground, with steps down to the yard.",
  size: "12 ft × 16 ft",
  workTypes: ["exterior", "structural"],
  who: "owner",
  hoa: "unsure",
};
