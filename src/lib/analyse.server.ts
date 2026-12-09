import { streamResponse, GatewayError } from "@lovable.dev/ai-gateway";
import { analysisSchema, CATEGORIES, groundAnalysis, type AnalyseResult } from "./analysis";

const SYSTEM = `You are BriefReady, a project-scoping assistant for freelance web designers and developers.
Analyse ONE informal client project request. Rules:
- "confirmed": explicitly stated in the request. "unclear": mentioned but vague or underspecified. "missing": an important scoping decision not addressed at all.
- Every confirmed and unclear item MUST include one or more quotes copied EXACTLY, character for character, from the request (short phrases are fine). Never paraphrase inside quotes. Missing items have an empty quotes array.
- Never invent facts, page counts, dates, prices, platforms or features. Do not treat assumptions as confirmed.
- Preserve every explicitly stated requirement as its own confirmed item (one item per page/deliverable/feature/date/responsibility).
- If the request gives two different values for the same thing (including dates, page counts or budgets), create one unclear item labeled "Conflicting information" with both exact phrases in quotes. Never choose one value silently.
- Only list missing items that are relevant to this request (e.g. page count, functionality, content ownership, deadline, budget, integrations, hosting, acceptance criteria).
- vagueTerms: words like "modern", "simple", "quickly", "ASAP", "user-friendly", "nice", "professional". term and quote must both appear exactly in the request.
- questions: 3-8 specific, non-duplicative client questions ordered by impact on scope/delivery, each with priority high/medium/low and a short reason. No numeric risk scores.
- summary: 1-3 neutral sentences describing only what was asked.`;

const jsonSchema = {
  type: "object",
  additionalProperties: false,
  required: ["summary", "items", "vagueTerms", "questions"],
  properties: {
    summary: { type: "string" },
    items: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["status", "category", "label", "detail", "quotes"],
        properties: {
          status: { type: "string", enum: ["confirmed", "unclear", "missing"] },
          category: { type: "string", enum: [...CATEGORIES] },
          label: { type: "string" },
          detail: { type: "string" },
          quotes: { type: "array", items: { type: "string" } },
        },
      },
    },
    vagueTerms: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["term", "quote", "clarification"],
        properties: { term: { type: "string" }, quote: { type: "string" }, clarification: { type: "string" } },
      },
    },
    questions: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["question", "priority", "reason"],
        properties: {
          question: { type: "string" },
          priority: { type: "string", enum: ["high", "medium", "low"] },
          reason: { type: "string" },
        },
      },
    },
  },
} as const;

export async function analyseWithAI(source: string): Promise<AnalyseResult> {
  let text = "";
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions: SYSTEM,
      input: [{ role: "user", content: `Client request:\n"""\n${source}\n"""` }],
      text: { format: { type: "json_schema", name: "brief_analysis", schema: jsonSchema, strict: true } },
    });
    for await (const ev of stream) {
      if (ev.type === "response.output_text.delta") text += ev.delta;
    }
  } catch (e) {
    if (e instanceof GatewayError) {
      console.error("Gateway error", e.code, e.httpStatus, e.ids);
      if (e.httpStatus === 429) return { ok: false, error: "The AI service is busy right now. Please wait a moment and try again." };
      if (e.httpStatus === 402) return { ok: false, error: "AI credits have run out for this workspace. Add credits and try again." };
    } else console.error(e);
    return { ok: false, error: "The analysis couldn't be completed. Please try again." };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: "The AI returned an unreadable result. Please try again." };
  }
  const result = analysisSchema.safeParse(parsed);
  if (!result.success) return { ok: false, error: "The AI returned an incomplete result. Please try again." };
  return { ok: true, analysis: groundAnalysis(source, result.data, "ai") };
}
