import { z } from "zod";

export const CATEGORIES = [
  "deliverable",
  "feature",
  "content",
  "timeline",
  "budget",
  "responsibility",
  "constraint",
  "technical",
  "acceptance",
  "other",
] as const;

export const itemSchema = z.object({
  status: z.enum(["confirmed", "unclear", "missing"]),
  category: z.enum(CATEGORIES),
  label: z.string().min(1),
  detail: z.string(),
  quotes: z.array(z.string()),
});

export const analysisSchema = z.object({
  summary: z.string().min(1),
  items: z.array(itemSchema),
  vagueTerms: z.array(
    z.object({ term: z.string(), quote: z.string(), clarification: z.string() }),
  ),
  questions: z.array(
    z.object({
      question: z.string().min(1),
      priority: z.enum(["high", "medium", "low"]),
      reason: z.string(),
    }),
  ),
});

export type RawAnalysis = z.infer<typeof analysisSchema>;
export type Item = z.infer<typeof itemSchema> & { id: string };
export type Analysis = Omit<RawAnalysis, "items"> & {
  items: Item[];
  mode: "ai" | "demo";
  droppedCount: number;
};

export type AnalyseResult = { ok: true; analysis: Analysis } | { ok: false; error: string };

export const TBC = "To be confirmed";
export const MAX_REQUEST_LENGTH = 12_000;

export function isRequestTooLong(request: string): boolean {
  return request.length > MAX_REQUEST_LENGTH;
}

export const SAMPLE_REQUEST =
  "Build a modern website for our bakery quickly. We need a homepage, menu and contact page. Customers should be able to contact us. We will share photos later.";

const norm = (s: string) => s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"');

/** True when quote appears verbatim in the source (ignoring case and curly-quote style). */
export function isExactQuote(source: string, quote: string): boolean {
  const q = norm(quote.trim()).toLowerCase();
  return q.length > 0 && norm(source).toLowerCase().includes(q);
}

/**
 * Enforces source grounding: confirmed/unclear items must carry at least one quote that
 * is an exact substring of the source; missing items carry no quotes.
 */
export function groundAnalysis(source: string, raw: RawAnalysis, mode: "ai" | "demo"): Analysis {
  let dropped = 0;
  const items: Item[] = [];
  raw.items.forEach((it, i) => {
    if (it.status === "missing") {
      items.push({ ...it, quotes: [], id: `i${i}` });
      return;
    }
    const quotes = it.quotes.map((q) => q.trim()).filter((q) => isExactQuote(source, q));
    if (quotes.length === 0) {
      dropped++;
      return;
    }
    items.push({ ...it, quotes, id: `i${i}` });
  });
  const vagueTerms = raw.vagueTerms.filter(
    (v) => isExactQuote(source, v.quote) && isExactQuote(source, v.term),
  );
  dropped += raw.vagueTerms.length - vagueTerms.length;
  const order = { high: 0, medium: 1, low: 2 } as const;
  const questions = [...raw.questions].sort((a, b) => order[a.priority] - order[b.priority]);
  return { summary: raw.summary, items, vagueTerms, questions, mode, droppedCount: dropped };
}
