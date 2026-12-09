import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, RotateCcw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { analyseRequest } from "@/lib/analyse.functions";
import { isRequestTooLong, SAMPLE_REQUEST } from "@/lib/analysis";
import { buildBrief, buildChecklist } from "@/lib/brief";
import { Results, type SessionState } from "@/components/brief/Results";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BriefReady — Evidence-backed project briefs" },
      { name: "description", content: "Paste a client's project request and get an editable brief with confirmed, unclear and missing items." },
      { property: "og:title", content: "BriefReady" },
      { property: "og:description", content: "Turn informal client requests into clear project briefs." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  const [text, setText] = useState("");
  const [state, setState] = useState<SessionState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [retryText, setRetryText] = useState<string | null>(null);
  const analyse = useServerFn(analyseRequest);
  const m = useMutation({
    mutationFn: (t: string) => analyse({ data: { text: t } }),
    onSuccess: (r, t) => {
      if (!r.ok) {
        setError(r.error);
        setRetryText(t);
        return;
      }
      setError(null);
      setRetryText(null);
      const a = r.analysis;
      setState({
        source: t.trim(), analysis: a, brief: buildBrief(a), checklist: buildChecklist(a), resolution: {},
        questions: a.questions.map((q, i) => ({ id: `q${i}`, text: q.question, priority: q.priority, reason: q.reason })),
      });
    },
    onError: (_error, t) => {
      setError("Something went wrong. Please try again.");
      setRetryText(t);
    },
  });
  const empty = text.trim().length === 0;
  const tooLong = isRequestTooLong(text);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <span className="font-serif text-xl font-semibold text-foreground">Brief<span className="text-primary">Ready</span></span>
          <span className="hidden text-xs text-muted-foreground sm:block">Review and confirm with your client before work begins.</span>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <p className="mb-6 text-xs text-muted-foreground sm:hidden">AI-generated draft. Review and confirm with your client before work begins.</p>
        {state ? (
          <Results state={state} setState={(fn) => setState((s) => (s ? fn(s) : s))} onReset={() => { setState(null); setText(""); }} />
        ) : (
          <div className="mx-auto max-w-3xl">
            <h1 className="font-serif text-4xl font-medium leading-tight text-foreground sm:text-5xl">Turn a messy client message into a clear project brief.</h1>
            <p className="mt-3 text-lg text-muted-foreground">BriefReady separates what's <strong className="text-confirmed">confirmed</strong>, what's <strong className="text-unclear">unclear</strong> and what's <strong className="text-missing">missing</strong> — with exact quotes so you can check every point.</p>
            <div className="mt-8 rounded-xl border bg-card p-5 sm:p-6">
              <label htmlFor="request" className="text-sm font-semibold text-foreground">Paste the client's project request</label>
              <Textarea id="request" value={text} onChange={(e) => setText(e.target.value)} rows={9} placeholder="e.g. a WhatsApp message, email or chat from your client…" className="mt-2 bg-background font-serif text-[17px] leading-relaxed" />
              <div className="mt-2 flex justify-end">
                <span aria-live="polite" className={`text-xs ${tooLong ? "text-destructive" : "text-muted-foreground"}`}>
                  {text.length.toLocaleString("en-US")} / 12,000
                </span>
              </div>
              {tooLong && <p role="alert" className="mt-1 text-sm text-destructive">Request is too long. Shorten it to 12,000 characters or fewer.</p>}
              {error && (
                <div role="alert" className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-md bg-missing-soft p-3 text-sm text-missing">
                  <p>{error}</p>
                  <Button size="sm" variant="outline" onClick={() => m.mutate(retryText ?? text)} disabled={m.isPending}>
                    {m.isPending ? <Loader2 className="size-4 animate-spin" /> : <RotateCcw className="size-4" />}
                    Try again
                  </Button>
                </div>
              )}
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Button onClick={() => m.mutate(text)} disabled={empty || tooLong || m.isPending}>
                  {m.isPending ? <><Loader2 className="size-4 animate-spin" /> Analysing…</> : <><Sparkles className="size-4" /> Analyse request</>}
                </Button>
                <Button variant="outline" onClick={() => { setText(SAMPLE_REQUEST); setError(null); setRetryText(null); }} disabled={m.isPending}>Use sample request</Button>
                {empty && <span className="text-sm text-muted-foreground">Paste a request to get started.</span>}
              </div>
              <p className="mt-4 text-xs text-muted-foreground">Your text is sent to an AI service to be analysed. It isn't saved by BriefReady. Don't paste passwords or sensitive personal data.</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
