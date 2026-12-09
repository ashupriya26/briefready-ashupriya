# BriefReady updates

## Build
- Add an inline editable text field to each checklist item while preserving its checkbox and status tag; ensure copied checklist text uses the edited value.
- Enforce a 12,000-character request limit with a live counter, clear validation message, and disabled analysis action without changing entered text.
- Add a retry action that resubmits the same request after analysis errors.
- Clarify the AI instructions for conflicting values and label those findings “Conflicting information.”
- Replace the input privacy notice with the requested wording.
- Add focused Vitest coverage for checklist copy text and confirmed-only brief overviews.

## Technical details
- Keep the existing React/TanStack flow, session-only state, design system controls, and current styling patterns.
- Run the relevant Vitest tests and verify the preview and current build status before finishing.
