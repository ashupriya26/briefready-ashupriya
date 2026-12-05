import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { groundAnalysis, SAMPLE_REQUEST, type AnalyseResult } from "./analysis";
import { DEMO_ANALYSIS } from "./demo-analysis";
import { analyseWithAI } from "./analyse.server";

export const analyseRequest = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ text: z.string().trim().min(1).max(12000) }).parse(d))
  .handler(async ({ data }): Promise<AnalyseResult> => {
    // Pasted text is processed in memory only and never stored.
    if (!process.env["LOVABLE_API_KEY"]) {
      if (data.text === SAMPLE_REQUEST) {
        return { ok: true, analysis: groundAnalysis(data.text, DEMO_ANALYSIS, "demo") };
      }
      return { ok: false, error: "AI analysis isn't configured. Try the sample request to see a demo analysis." };
    }
    return analyseWithAI(data.text);
  });
