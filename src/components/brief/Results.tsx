import { useMemo, useState } from "react";
import { Check, Copy, Plus, Quote, RotateCcw, Trash2, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { TBC, type Analysis, type Item } from "@/lib/analysis";
import { BRIEF_SECTIONS, briefToText, sectionFor, type Brief, type CheckItem, updateChecklistItemText } from "@/lib/brief";
import { Chip } from "./Chips";
import { copyText } from "./copy";

export type Question = { id: string; text: string; priority: "high" | "medium" | "low"; reason: string };
export type Resolution = Record<string, { clarified: boolean; answer: string }>;

export type SessionState = {
  source: string;
  analysis: Analysis;
  brief: Brief;
  checklist: CheckItem[];
  questions: Question[];
  resolution: Resolution;
};

function Section({ title, eyebrow, action, children, id }: { title: string; eyebrow?: string; action?: React.ReactNode; children: React.ReactNode; id?: string }) {
  return (
    <section id={id} className="rounded-xl border bg-card p-5 sm:p-6">
      <div className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          {eyebrow && <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{eyebrow}</p>}
          <h2 className="font-serif text-2xl font-medium text-foreground">{title}</h2>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function highlight(source: string, quotes: string[]) {
  if (!quotes.length) return source;
  const esc = quotes.map((q) => q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  const parts = source.split(new RegExp(`(${esc})`, "gi"));
  return parts.map((p, i) =>
    i % 2 === 1 ? <mark key={i} className="rounded-sm bg-accent px-0.5 text-accent-foreground">{p}</mark> : <span key={i}>{p}</span>,
  );
}

export function Results({ state, setState, onReset }: { state: SessionState; setState: (fn: (s: SessionState) => SessionState) => void; onReset: () => void }) {
  const { analysis, source, brief, checklist, questions, resolution } = state;
  const [active, setActive] = useState<string[]>([]);
  const groups = useMemo(
    () => (["confirmed", "unclear", "missing"] as const).map((s) => ({ status: s, items: analysis.items.filter((i) => i.status === s) })),
    [analysis.items],
  );
  const update = (patch: Partial<SessionState>) => setState((s) => ({ ...s, ...patch }));
  const setRes = (id: string, r: Partial<{ clarified: boolean; answer: string }>) =>
    setState((s) => ({ ...s, resolution: { ...s.resolution, [id]: { clarified: false, answer: "", ...s.resolution[id], ...r } } }));

  const addAnswerToBrief = (item: Item) => {
    const answer = resolution[item.id]?.answer.trim();
    if (!answer) return;
    const key = sectionFor(item);
    const line = `• ${item.label}: ${answer} (clarified by client)`;
    setState((s) => {
      const cur = s.brief[key];
      const next = cur.trim() === TBC ? line : `${cur}\n${line}`;
      return {
        ...s,
        brief: { ...s.brief, [key]: next },
        checklist: s.checklist.map((c) => (c.id === item.id ? { ...c, tbc: false, text: `${item.label}: ${answer}` } : c)),
        resolution: { ...s.resolution, [item.id]: { answer, clarified: true } },
      };
    });
  };

  const unresolved = analysis.items.filter((i) => i.status !== "confirmed");
  const clarifiedCount = unresolved.filter((i) => resolution[i.id]?.clarified).length;
  const full = briefToText(brief, checklist, questions);

  const labels = { confirmed: "Confirmed", unclear: "Unclear", missing: "Missing" } as const;
  const help = {
    confirmed: "Explicitly stated in the request.",
    unclear: "Mentioned, but too vague to scope.",
    missing: "Important decisions not addressed.",
  } as const;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
      <aside className="lg:sticky lg:top-6 lg:self-start">
        <div className="rounded-xl border bg-card p-5">
          <div className="mb-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
            <h2 className="text-sm font-semibold text-foreground">Original request</h2>
            <Button variant="ghost" size="sm" onClick={onReset}><RotateCcw className="size-4" /> New request</Button>
          </div>
          <p className="whitespace-pre-wrap rounded-lg bg-muted p-4 font-serif text-[17px] leading-relaxed text-foreground">
            {highlight(source, active)}
          </p>
          <p className="mt-3 text-xs text-muted-foreground">Select a quote on the right to highlight it here.</p>
          <div className="mt-5 grid grid-cols-3 gap-2 text-center">
            {groups.map((g) => (
              <div key={g.status} className="rounded-lg border p-2">
                <div className="text-xl font-semibold text-foreground">{g.items.length}</div>
                <Chip kind={g.status}>{labels[g.status]}</Chip>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            {clarifiedCount} of {unresolved.length} open items clarified by client
          </p>
        </div>
      </aside>

      <div className="min-w-0 space-y-6">
        {analysis.mode === "demo" && (
          <div className="flex gap-2 rounded-lg border border-unclear/30 bg-unclear-soft p-3 text-sm text-foreground">
            <Info className="mt-0.5 size-4 shrink-0 text-unclear" />
            <span><strong>Demo analysis.</strong> This is a pre-written example for the sample request, not a live AI response.</span>
          </div>
        )}
        {analysis.droppedCount > 0 && (
          <div className="flex gap-2 rounded-lg border bg-muted p-3 text-sm text-muted-foreground">
            <Info className="mt-0.5 size-4 shrink-0" />
            <span>{analysis.droppedCount} AI finding{analysis.droppedCount > 1 ? "s were" : " was"} removed because the quote didn't match your request word-for-word.</span>
          </div>
        )}

        <Section title="Summary" eyebrow="Step 1 · Understand">
          <p className="leading-relaxed text-foreground">{analysis.summary}</p>
        </Section>

        <Section title="Requirement review" eyebrow="Step 2 · Verify">
          <div className="space-y-6">
            {groups.map((g) => (
              <div key={g.status}>
                <div className="mb-2 flex items-baseline gap-2">
                  <Chip kind={g.status}>{labels[g.status]}</Chip>
                  <span className="text-sm text-muted-foreground">{help[g.status]}</span>
                </div>
                {g.items.length === 0 ? (
                  <p className="rounded-lg border border-dashed p-3 text-sm text-muted-foreground">Nothing in this group.</p>
                ) : (
                  <ul className="divide-y rounded-lg border">
                    {g.items.map((item) => (
                      <li key={item.id} className="p-4" data-testid={`item-${g.status}`}>
                        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                          <div className="min-w-0">
                            <p className="font-medium text-foreground">{item.label}</p>
                            <p className="mt-0.5 text-sm text-muted-foreground">{item.detail}</p>
                          </div>
                          {g.status !== "confirmed" && (
                            <Chip kind={resolution[item.id]?.clarified ? "clarified" : "tbc"}>
                              {resolution[item.id]?.clarified ? "Clarified by client" : TBC}
                            </Chip>
                          )}
                        </div>
                        {item.quotes.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-2">
                            {item.quotes.map((q) => (
                              <button
                                key={q}
                                type="button"
                                onClick={() => setActive(item.quotes)}
                                className="inline-flex items-start gap-1.5 rounded-md bg-quote px-2 py-1 text-left font-serif text-sm italic text-accent-foreground transition-colors hover:bg-accent"
                              >
                                <Quote className="mt-0.5 size-3 shrink-0" />“{q}”
                              </button>
                            ))}
                          </div>
                        )}
                        {g.status !== "confirmed" && (
                          <div className="mt-3 space-y-2">
                            <Textarea
                              aria-label={`Client's answer for ${item.label}`}
                              placeholder="Client's answer (optional) — paste it here once they reply"
                              value={resolution[item.id]?.answer ?? ""}
                              onChange={(e) => setRes(item.id, { answer: e.target.value })}
                              className="min-h-[38px] bg-background text-sm"
                              rows={1}
                            />
                            <div className="flex flex-wrap gap-2">
                              <Button size="sm" variant="outline" onClick={() => setRes(item.id, { clarified: !resolution[item.id]?.clarified })}>
                                <Check className="size-4" />
                                {resolution[item.id]?.clarified ? "Mark as to be confirmed" : "Mark clarified"}
                              </Button>
                              <Button size="sm" variant="ghost" disabled={!resolution[item.id]?.answer.trim()} onClick={() => addAnswerToBrief(item)}>
                                <Plus className="size-4" /> Add answer to brief
                              </Button>
                            </div>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </Section>

        <Section title="Vague wording" eyebrow="Ambiguity check">
          {analysis.vagueTerms.length === 0 ? (
            <p className="text-sm text-muted-foreground">No vague terms flagged.</p>
          ) : (
            <ul className="space-y-3">
              {analysis.vagueTerms.map((v, i) => (
                <li key={i} className="grid gap-1 rounded-lg border p-3 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
                  <button type="button" onClick={() => setActive([v.quote])} className="text-left font-serif text-lg italic text-unclear">“{v.term}”</button>
                  <div className="min-w-0 text-sm">
                    <p className="text-muted-foreground">In: “{v.quote}”</p>
                    <p className="mt-1 text-foreground">{v.clarification}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section
          id="brief"
          title="Project brief"
          eyebrow="Step 3 · Edit"
          action={<Button size="sm" onClick={() => copyText(full, "Complete brief")}><Copy className="size-4" /> Copy full brief</Button>}
        >
          <p className="mb-4 text-sm text-muted-foreground">Built only from confirmed facts. Edit freely — changes are kept for this session.</p>
          <div className="space-y-4">
            {BRIEF_SECTIONS.map((s) => (
              <div key={s.key}>
                <div className="mb-1 flex items-center justify-between">
                  <label htmlFor={`brief-${s.key}`} className="text-sm font-semibold text-foreground">{s.title}</label>
                  <Button size="sm" variant="ghost" className="h-7" aria-label={`Copy ${s.title}`} onClick={() => copyText(`${s.title}\n${brief[s.key]}`, s.title)}>
                    <Copy className="size-3.5" /> Copy
                  </Button>
                </div>
                <Textarea
                  id={`brief-${s.key}`}
                  value={brief[s.key]}
                  onChange={(e) => update({ brief: { ...brief, [s.key]: e.target.value } })}
                  className={cn("min-h-[72px] bg-background leading-relaxed", brief[s.key].trim() === TBC && "italic text-unclear")}
                />
              </div>
            ))}
          </div>
        </Section>

        <Section
          title="Deliverables checklist"
          action={<Button size="sm" variant="outline" onClick={() => copyText(checklist.map((c) => `[${c.done ? "x" : " "}] ${c.text}${c.tbc ? ` (${TBC})` : ""}`).join("\n"), "Checklist")}><Copy className="size-4" /> Copy</Button>}
        >
          {checklist.length === 0 ? (
            <p className="text-sm text-muted-foreground">No deliverables were stated. Ask the client what they expect to receive.</p>
          ) : (
            <ul className="space-y-2">
              {checklist.map((c) => (
                <li key={c.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-lg border p-3">
                  <Checkbox
                    id={`chk-${c.id}`}
                    checked={c.done}
                    aria-label={`Mark checklist item ${c.text} complete`}
                    onCheckedChange={(v) => update({ checklist: checklist.map((x) => (x.id === c.id ? { ...x, done: v === true } : x)) })}
                  />
                  <Input
                    aria-label={`Checklist item ${c.id} text`}
                    value={c.text}
                    onChange={(e) => update({ checklist: updateChecklistItemText(checklist, c.id, e.target.value) })}
                    className={cn("h-9 min-w-0 border-0 bg-transparent px-2 text-sm shadow-none focus-visible:ring-1", c.done && "text-muted-foreground line-through")}
                  />
                  {c.tbc ? <Chip kind="tbc">{TBC}</Chip> : <Chip kind="confirmed">Confirmed</Chip>}
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section
          title="Questions for the client"
          eyebrow="Step 4 · Clarify"
          action={<Button size="sm" variant="outline" onClick={() => copyText(questions.map((q, i) => `${i + 1}. ${q.text}`).join("\n"), "Questions")}><Copy className="size-4" /> Copy</Button>}
        >
          <p className="mb-4 text-sm text-muted-foreground">Ordered by how much each answer affects scope or delivery. Priority is a judgement, not a measured score.</p>
          <ol className="space-y-3">
            {questions.map((q, i) => (
              <li key={q.id} className="rounded-lg border p-3">
                <div className="mb-2 flex items-center gap-2">
                  <span className="text-sm font-semibold text-muted-foreground">{i + 1}.</span>
                  <Chip kind={q.priority}>{q.priority} priority</Chip>
                  <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">{q.reason}</span>
                  <Button size="icon" variant="ghost" className="size-7" aria-label="Remove question" onClick={() => update({ questions: questions.filter((x) => x.id !== q.id) })}>
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
                <Textarea
                  aria-label={`Question ${i + 1}`}
                  value={q.text}
                  onChange={(e) => update({ questions: questions.map((x) => (x.id === q.id ? { ...x, text: e.target.value } : x)) })}
                  className="min-h-[44px] bg-background"
                  rows={2}
                />
              </li>
            ))}
          </ol>
          <Button
            size="sm" variant="ghost" className="mt-3"
            onClick={() => update({ questions: [...questions, { id: `q${Date.now()}`, text: "", priority: "low", reason: "Added by you" }] })}
          >
            <Plus className="size-4" /> Add question
          </Button>
        </Section>
      </div>
    </div>
  );
}
