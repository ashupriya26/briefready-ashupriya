import { TBC, type Analysis, type Item } from "./analysis";

export type BriefSectionKey = "overview" | "scope" | "deliverables" | "timeline" | "responsibilities" | "acceptance";
export type Brief = Record<BriefSectionKey, string>;

export const BRIEF_SECTIONS: { key: BriefSectionKey; title: string }[] = [
  { key: "overview", title: "Project overview" },
  { key: "scope", title: "Confirmed scope" },
  { key: "deliverables", title: "Deliverables" },
  { key: "timeline", title: "Constraints & timeline" },
  { key: "responsibilities", title: "Responsibilities" },
  { key: "acceptance", title: "Acceptance criteria" },
];

export function sectionFor(item: Item): BriefSectionKey {
  switch (item.category) {
    case "deliverable": return "deliverables";
    case "timeline": case "budget": case "constraint": case "technical": return "timeline";
    case "responsibility": return "responsibilities";
    case "acceptance": return "acceptance";
    default: return "scope";
  }
}

/** Brief built only from confirmed items; anything else reads "To be confirmed". */
export function buildBrief(a: Analysis): Brief {
  const confirmed = a.items.filter((i) => i.status === "confirmed");
  const list = (k: BriefSectionKey) => {
    const rows = confirmed.filter((i) => sectionFor(i) === k).map((i) => `• ${i.label}`);
    return rows.length ? rows.join("\n") : TBC;
  };
  const overview = confirmed.map((i) => `• ${i.label}`);
  return {
    overview: overview.length ? overview.join("\n") : TBC,
    scope: list("scope"),
    deliverables: list("deliverables"),
    timeline: list("timeline"),
    responsibilities: list("responsibilities"),
    acceptance: list("acceptance"),
  };
}

export type CheckItem = { id: string; text: string; done: boolean; tbc: boolean };

export function buildChecklist(a: Analysis): CheckItem[] {
  return a.items
    .filter((i) => ["deliverable", "feature", "content"].includes(i.category))
    .map((i) => ({ id: i.id, text: i.label, done: false, tbc: i.status !== "confirmed" }));
}

export function updateChecklistItemText(checklist: CheckItem[], id: string, text: string): CheckItem[] {
  return checklist.map((item) => (item.id === id ? { ...item, text } : item));
}

export function briefToText(brief: Brief, checklist: CheckItem[], questions: { text: string; priority: string }[]) {
  const parts = ["PROJECT BRIEF (draft — confirm with client)", ""];
  for (const s of BRIEF_SECTIONS) parts.push(s.title.toUpperCase(), brief[s.key], "");
  parts.push("DELIVERABLES CHECKLIST");
  for (const c of checklist) parts.push(`[${c.done ? "x" : " "}] ${c.text}${c.tbc ? ` (${TBC})` : ""}`);
  parts.push("", "QUESTIONS FOR THE CLIENT");
  questions.forEach((q, i) => parts.push(`${i + 1}. [${q.priority.toUpperCase()}] ${q.text}`));
  return parts.join("\n");
}
