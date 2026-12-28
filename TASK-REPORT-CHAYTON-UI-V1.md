# CHAYTON — UI V1 Professional Workspace

- Task ID: CHAYTON-UI-V1-20261228
- Branch: feat/ui-v1-professional-workspace
- Scope: Frontend / UI/UX only

## Summary
Updated the existing React + TypeScript + Vite workspace into a responsive three-area UI: navigation/projects, central conversation, and outputs/preview. No Supabase, authentication, secrets, AI gateway, or agent backend changes were made.

## Implemented
- Navigation active states, project filtering and local project creation flow.
- PIA messages left / user messages right; Enter sends and Shift+Enter inserts a newline.
- Explicit local mock chat adapter; it does not call an AI service.
- Local file selection UI; files are session-only references and are not uploaded.
- Preview / Files / Code tabs, local demo HTML output, copy and download controls.
- HTML preview rendered inside sandboxed iframe (sandbox="allow-forms"); no scripts or same-origin permissions granted.
- Preview width control, zoom, device viewport presets, close/open and mobile preview view.
- Responsive mobile navigation and separate preview screen.
- Semantic labels, keyboard focus styles and reduced-motion support.

## Files changed
- src/App.tsx — workspace state, components and frontend-only adapters.
- src/styles.css — shared design tokens, component rules and responsive breakpoints.
- README.md — current frontend scope and limitations.
- TASK-REPORT-CHAYTON-UI-V1.md — this report.

## Test status — NOT RUN
This GitHub-only editing session does not provide a local Node install or browser runtime. The following checks have not been executed and are not marked as passing:
- npm install
- TypeScript validation / npm run build
- Browser console inspection
- Desktop / tablet / mobile browser checks
- Chat, project, tabs, panel and keyboard interaction tests
- Playwright E2E

Run locally/CI:

```bash
npm install
npm run build
```

## Known limitations
- Chat uses a disclosed local mock adapter; no real PIA/AI service.
- Projects and messages are in-memory and reset on reload.
- Selected files are tracked only in the UI; no upload or persistence service exists.
- PDF, DOCX, XLSX, PPTX, image and ZIP rich rendering are not implemented.
- Full syntax highlighting / Markdown rendering is not included in this pass.
- A sandboxed iframe is used for HTML; production should additionally use a dedicated isolated preview origin and restrictive CSP.
- No Playwright dependency or browser automation was added.

## Security / data boundary
No Supabase connection, table mutation, authentication flow, API key, secret, AI Gateway integration or agent backend was introduced. Generated HTML is not executed in the parent application context.
