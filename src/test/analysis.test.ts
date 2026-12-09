import { describe, expect, it } from "vitest";
import { groundAnalysis, isExactQuote, isRequestTooLong, SAMPLE_REQUEST, TBC } from "@/lib/analysis";
import { DEMO_ANALYSIS } from "@/lib/demo-analysis";
import { briefToText, buildBrief, buildChecklist, updateChecklistItemText } from "@/lib/brief";

describe("source grounding", () => {
  it("accepts exact substrings and rejects fabricated quotes", () => {
    expect(isExactQuote(SAMPLE_REQUEST, "menu and contact page")).toBe(true);
    expect(isExactQuote(SAMPLE_REQUEST, "five pages")).toBe(false);
  });
  it("drops confirmed items whose quote is not in the source", () => {
    const a = groundAnalysis(SAMPLE_REQUEST, {
      summary: "x", vagueTerms: [], questions: [],
      items: [
        { status: "confirmed", category: "deliverable", label: "Blog", detail: "", quotes: ["a blog section"] },
        { status: "missing", category: "budget", label: "Budget", detail: "", quotes: ["anything"] },
      ],
    }, "ai");
    expect(a.items).toHaveLength(1);
    expect(a.items[0]?.quotes).toEqual([]);
    expect(a.droppedCount).toBe(1);
  });
  it("demo analysis is fully grounded in the sample", () => {
    expect(groundAnalysis(SAMPLE_REQUEST, DEMO_ANALYSIS, "demo").droppedCount).toBe(0);
  });
});

describe("request length", () => {
  it("allows up to 12,000 characters and rejects longer requests", () => {
    expect(isRequestTooLong("x".repeat(12_000))).toBe(false);
    expect(isRequestTooLong("x".repeat(12_001))).toBe(true);
  });
});

describe("brief and checklist text", () => {
  it("copies an edited checklist item text", () => {
    const analysis = groundAnalysis("Homepage", {
      summary: "A homepage project.",
      items: [{ status: "confirmed", category: "deliverable", label: "Homepage", detail: "", quotes: ["Homepage"] }],
      vagueTerms: [],
      questions: [],
    }, "ai");
    const checklist = updateChecklistItemText(buildChecklist(analysis), "i0", "Redesigned homepage");
    const copied = briefToText(buildBrief(analysis), checklist, []);

    expect(copied).toContain("DELIVERABLES CHECKLIST\n[ ] Redesigned homepage");
    expect(copied).not.toContain("DELIVERABLES CHECKLIST\n[ ] Homepage");
  });

  it("uses To be confirmed for an overview without confirmed items", () => {
    const analysis = groundAnalysis("Booking is undecided.", {
      summary: "A project summary.",
      items: [{ status: "unclear", category: "feature", label: "Booking", detail: "", quotes: ["Booking"] }],
      vagueTerms: [],
      questions: [],
    }, "ai");

    expect(buildBrief(analysis).overview).toBe(TBC);
  });

  it("lists only confirmed labels in the overview", () => {
    const analysis = groundAnalysis("Homepage and booking are discussed.", {
      summary: "A project summary.",
      items: [
        { status: "confirmed", category: "deliverable", label: "Homepage", detail: "", quotes: ["Homepage"] },
        { status: "unclear", category: "feature", label: "Booking", detail: "", quotes: ["booking"] },
        { status: "missing", category: "budget", label: "Budget", detail: "", quotes: [] },
      ],
      vagueTerms: [],
      questions: [],
    }, "ai");
    const overview = buildBrief(analysis).overview;

    expect(overview).toBe("• Homepage");
    expect(overview).not.toContain("Booking");
    expect(overview).not.toContain("Budget");
  });
});
