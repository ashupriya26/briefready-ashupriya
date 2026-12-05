# Briefready Ashupriya

Build a polished, functional MVP web app called BriefReady. This is a focused project-scoping assistant for independent freelancers, initially web designers and developers. It is NOT a freelancer marketplace. Do not build client/freelancer accounts, dashboards, matching, bidding, ratings, job feeds, notifications or integrations.

PRODUCT PURPOSE
A freelancer pastes one informal client project request (from WhatsApp, email or chat). BriefReady analyses it and creates an editable, evidence-backed project brief. It must distinguish:
- Confirmed: explicitly stated in the source request.
- Unclear: mentioned, but too vague or insufficiently specific.
- Missing: important decision not addressed in the request.
Never present assumptions or inferred details as facts.

CORE END-TO-END WORKFLOW
1. Landing/workspace screen with concise explanation and a large paste area labelled “Paste the client's project request”.
2. Include a realistic example request and a “Use sample request” action. Sample: “Build a modern website for our bakery quickly. We need a homepage, menu and contact page. Customers should be able to contact us. We will share photos later.”
3. User can paste/edit input and click “Analyse request”.
4. Show analysis results with original request visible alongside results (responsive stacked layout on mobile):
   - Summary of request.
   - Requirement review grouped into Confirmed, Unclear and Missing.
   - For every Confirmed and Unclear item, show an exact supporting quote from the original request. Do not fabricate quotes.
   - Extract explicit deliverables, features, constraints, dates and responsibilities only when stated.
   - Flag vague wording such as “modern”, “simple”, “quickly”, “ASAP”, “user-friendly”, and explain what needs clarification.
   - Missing decisions should include important scoping questions such as number of pages, functionality, content ownership, deadline/date, budget, integrations, acceptance criteria, but only mark as missing if absent and relevant to the request.
5. Generate an editable project brief using ONLY confirmed facts. Any unknown or unresolved field must say “To be confirmed”. Include project overview, confirmed scope, deliverables, constraints/timeline, responsibilities, and acceptance criteria. Never invent page count, dates, prices, platform, features or commitments.
6. Generate a deliverables checklist. Checklist items must be grounded in confirmed requirements; unresolved deliverables must be clearly labelled “To be confirmed”.
7. Generate a short prioritised list of client clarification questions. Questions should be specific, non-duplicative, and ordered by how much the answer affects scope or delivery.
8. Allow editing the brief and questions in place, checking checklist items, copying individual sections and copying the complete brief. Add clear success feedback for copy actions.
9. Allow user to analyse another request/reset.

THREE NAMED IMPROVEMENTS TO IMPLEMENT
A. Evidence-backed analysis: each confirmed/unclear item displays its source quote, so the freelancer can verify the AI interpretation.
B. Ambiguity and decision prioritisation: identify vague terms and missing decisions, then label questions High / Medium / Low priority with a short reason. Do not claim an objective risk score.
C. Interactive brief validation: editable brief, checkable deliverables, and a simple status for unresolved items (To be confirmed / Clarified by client). User can mark an item clarified; do not invent the answer. If practical, allow adding the client's answer as text and update the editable brief manually.

AI / IMPLEMENTATION
Use Lovable's supported full-stack TypeScript stack. Use an actual LLM call through a secure server-side function if an AI provider is configured/available. Never expose API keys in frontend code. If no provider credentials are available, build a clearly labelled deterministic demo analysis for the included sample request and a robust interface that can later be connected to an LLM. Do not pretend a heuristic result is a real AI response. Prefer structured JSON output validated on the server. Enforce source-grounding: every quote must be an exact substring of source text; confirmed requires explicit wording; unclear requires wording present but underspecified; missing requires absence. If model output is invalid, handle gracefully and ask user to retry. Do not store pasted client text in a database by default; process in-session and avoid unnecessary retention. No login or integrations.

DESIGN
Make it feel like a credible, premium productivity tool, not a generic AI chatbot. Clean editorial SaaS interface, warm off-white background, deep ink/navy typography, restrained teal/blue accent, subtle borders, generous whitespace, excellent hierarchy, readable cards, accessible contrast, responsive desktop/mobile. Use clear status chips for Confirmed, Unclear, Missing and priority. Avoid excessive gradients, oversized hero sections, decorative illustrations and clutter. Make the product feel useful and immediately understandable.

QUALITY / EDGE CASES
- Empty input: disable analysis and show helpful prompt.
- Very short or vague input: still return useful Missing/Unclear analysis, not fabricated details.
- Detailed input: preserve all explicitly stated requirements.
- Conflicting dates or requirements: flag as Unclear and quote both relevant phrases.
- No date/budget/responsibility mentioned: label Missing only when relevant; never fill it in.
- Ensure copy works and edits persist in the current session.
- Include loading, error and empty states.
- Add a small notice: “AI-generated draft. Review and confirm with your client before work begins.”
- Do not claim the app guarantees fewer disputes or measured outcomes.

Build the complete working MVP, not just a static mockup. After implementation, test the sample workflow and fix obvious UI or runtime issues.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://briefready-ashupriya.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/ea0206fb-4cbe-452f-9a42-26e0a3a8dcac).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
