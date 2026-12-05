import { describe, expect, it } from "vitest";
import { groundAnalysis, isExactQuote, SAMPLE_REQUEST } from "@/lib/analysis";
import { DEMO_ANALYSIS } from "@/lib/demo-analysis";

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
