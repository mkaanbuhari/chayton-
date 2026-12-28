# CHAYTON

**See Further. Build Faster.**

CHAYTON is a premium AI autonomous workspace UI foundation.

## Frontend stack
- React 18 + TypeScript (strict) + Vite
- Lucide React icons
- Three-area workspace: navigation, PIA conversation, live output panel
- Responsive CSS design system

## Development
```bash
npm install
npm run dev
npm run build
```

## Workspace UI V1
The current UI follows the CHAYTON three-panel reference:
- Left navigation with account and settings at the bottom
- Central PIA workspace with Chat, Tasks, Files and Report tabs
- Right output panel with Preview, Code, Files and Terminal tabs
- Bottom subscription and credit bar
- Responsive navigation and preview overlay for smaller screens

## Integration boundary
This repository stage is still frontend-only. Chat, task examples, project selection, credit figures and preview content are UI/demo state. No live PIA service, authentication, Supabase persistence, AI Gateway, Token & Cost Manager, file upload service, live project dev server or terminal backend is connected. Terminal commands are deliberately not executed by this UI.

Generated HTML is displayed in a sandboxed iframe. A production preview service should use a dedicated isolated origin and restrictive CSP.

See `TASK-REPORT-CHAYTON-UI-V1.md` for implementation scope and verification status.
