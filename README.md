# CHAYTON

**See Further. Build Faster.**

CHAYTON is a premium AI autonomous workspace UI foundation.

## Frontend stack
- React 18 + TypeScript (strict) + Vite
- Lucide React icons
- Three-area workspace: navigation, conversation, output/preview
- Shared design tokens and responsive CSS

## Development
```bash
npm install
npm run dev
npm run build
```

## UI V1 scope
This stage is frontend-only. Chat uses an explicit local mock adapter; projects and file references are in-memory. Generated HTML preview is isolated in a sandboxed iframe.

Authentication, persistence, Supabase, AI Gateway, PIA/agent orchestration and file-upload services are intentionally not connected in this phase.

See `TASK-REPORT-CHAYTON-UI-V1.md` for implementation scope, limitations and test status.
