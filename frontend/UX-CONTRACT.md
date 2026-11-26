# UI contract

Business source: supplied PRD PiringCek v1.0; existing source data.ts, store.tsx and route workflows. Existing demo lifecycle retained. No production AI, auth or external writes.
Canonical owners: navigation AppShell.tsx; buttons/fields globals.css; logo/theme/heading/status indicators ui.tsx; scan result ResultView.tsx; charts charts.tsx; demo persistence store.tsx. Native select and date controls remain OS-owned for operational forms, with localized surrounding labels. Page document owns scrolling; wide tables own horizontal overflow. No table bulk selection.
Feedback: inline field errors, role=status for reversible success, role=alert for failure. Demo edits remain browser-local; no external submission. Scan saves return to history detail or restart capture for 'Simpan & scan lagi'. Filter operations preserve existing route behavior. Existing inline reset confirmation names data loss. Demo login must not claim real authentication.
Source manifest: .openai/hosting.json is Sites-only; no GitHub integration. Photo provenance in ASSETS.md. Photographs illustrate product context; demo percentages are examples independent of photographs.

## Canonical UI Map

| Capability     | Canonical owner                        | Source of truth                                     | Allowed variants                         | Verification                                              |
| -------------- | -------------------------------------- | --------------------------------------------------- | ---------------------------------------- | --------------------------------------------------------- |
| Select/Listbox | Native select with shared .field       | Existing scan/insight/recap forms and this contract | OS-owned popup                           | Static ownership audit; browser QA unavailable internally |
| Date           | Existing recap range controls          | Existing recap workflow                             | Existing presets                         | Typecheck and build                                       |
| Form           | Shared .field plus route validation    | Existing demo workflows                             | Login, gramasi, student ratings          | Strict audit and typecheck                                |
| Scrollbar      | src/app/globals.css                    | DESIGN.md                                           | Global baseline, horizontal table scroll | Static CSS inspection                                     |
| Toast          | Existing role=status inline feedback   | Scan workflow and ui.tsx                            | Save, reset                              | Static semantic inspection                                |
| CRUD           | StoreProvider and existing route flows | src/lib/store.tsx                                   | Save and continue / save and view detail | Build and source review                                   |
