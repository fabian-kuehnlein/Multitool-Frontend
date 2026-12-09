# AGENTS.md

Angular 22 frontend for the Multitool app. Standalone components (no NgModules), zoneless change detection, signals, Angular Material, SCSS, dayjs. All routes are lazy-loaded in `src/app/app.routes.ts`; app bootstrap/config is `src/main.ts` + `src/app/app.config.ts`.

> **Read this first:** the repository conventions live in `.github/instructions/` (README.md is the index). **Before starting any task that writes or changes code, read the relevant instruction files and follow them** — they are the contract for this repo. The summary in [Conventions](#conventions) below is only a quick reminder; the instruction files win when in doubt.

## Commands

- `npm start` — dev server (`ng serve`, development config). No prebuild hook runs.
- `npm run build` — production build. Triggers `prebuild` (`scripts/set-env.js`) first — see env gotcha below.
- Typecheck/verification: `npm run build` or `npx tsc --noEmit -p tsconfig.app.json`.
- No lint or test setup exists. There is no `test` architect target and no `*.spec.ts` files, so `npm test` fails. CI does not run tests either.

## Environment gotcha (high priority)

- `npm run build` runs `scripts/set-env.js`, which **overwrites** `src/environments/environment.prod.ts` from the `API_URL` env var. If `API_URL` is unset, it bakes the literal string `'undefined'` into the production bundle (the current committed file already shows this). Deploys must set `API_URL`, e.g. docker build `--build-arg`/env or CI env.
- `ng serve` does **not** run prebuild; development builds use `environment.development.ts`, which points at the remote integration backend (`https://multitool-api-integration.onrender.com`), not localhost.
- `environment.ts` (base) points at `http://localhost:5100` but is always replaced by a file replacement in both dev and prod configs.
- API base for every service is `${environment.MultitoolApi}/api/<Controller>`.

## Architecture

- `src/app/core/` — auth (login page, guard, JWT interceptor), layout, services, date (dayjs Material DateAdapter).
- `src/app/modules/` — one folder per feature: `calendar`, `custom-table`, `kanban`, `settings`, `todo`, `work-time-planner`. Each feature splits HTTP from logic: `<feature>-http.service.ts` (raw HttpClient) + `<feature>.service.ts` (signals/state). Models live under `models/` with `dtos/`/`enums`/`metadata`/`ui` subfolders; `models/index.ts` barrel exports exist.
- `src/app/shared/` — shared components, models, services, utilities.
- Auth: JWT stored in `localStorage` under `auth_token`; `AuthService` checks `exp` locally; `auth.interceptor.ts` auto-logs-out on 401 or expired token.

## Conventions

- **Single source of truth:** `.github/instructions/` (README.md is the index). **Before writing or changing code, read the instruction file(s) that cover your task** (see the task → file map below) and follow them — they win over this summary. The bullets below are only a quick reminder.
- **Comment style:** Prefer simple `//` comments for intent. Do **not** use decorative separators/banners or padding with `-`, `=`, `_`, `*`, or Unicode box-drawing chars (`─`, `═`, etc.). For small subsections use `// -- Section Name` (max two leading dashes, no trailing dashes/padding). For major sections that truly need stronger separation use `// --` on its own line above and below the name (rare; not default). Keep comments readable and easy to type manually.
- **Keep the conventions current (mandatory):** when you make a **structural or architectural decision** (centralizing a cross-cutting concern such as snackbars/forms/components, introducing a new folder or pattern, changing how files/dialogs/services are structured), **update the documentation in the same commit** — the relevant file(s) in `.github/instructions/`, the index/README and this task→file map. If you built something future code should mirror, write it down here. Details: `.github/instructions/README.md` → *Keeping these conventions current*.
- **Where to find what** (full index: `.github/instructions/README.md`):
  - Naming (classes, directives/pipes, services, files, variables, functions, enums, SCSS): `02-naming-conventions.md`
  - Folder layout / adding a feature: `03-project-structure.md`
  - Child component placement (page-only vs shared): `03-project-structure.md` + `11-code-organization-and-splitting.md`
  - Backend-aligned model names: `02-naming-conventions.md` + `06-http-and-models.md`
  - Components, class layout, templates, dialogs: `04-components.md`; shared dialog service structure: `03-project-structure.md` + `05-state-and-services.md`
  - State & services / signals: `05-state-and-services.md`
  - HTTP, models, DTOs: `06-http-and-models.md`
  - Routing, guards, auth: `07-routing-and-auth.md`
  - Styling & theming: `08-styling-and-theming.md`
  - Dates & German UI: `09-dates-and-localization.md`
  - Git, commit messages, verification: `10-git-and-workflow.md`
  - Organizing/splitting code by responsibility: `11-code-organization-and-splitting.md`
  - Snackbars & user feedback: `12-snackbars-and-user-feedback.md`
- Keep the root `README.md` in sync: when a change affects what it documents (commands/scripts, build, dev server, deployment, project setup), update it in the same commit.
- German UI: `de` locale, dayjs `DD.MM.YYYY` / `HH:mm` formats, German MatPaginator labels. Keep new UI text German.
- Dates: all general date parsing/formatting/comparison goes through `DateUtil` in `src/app/shared/utilities/date.util.ts` (pure functions, dayjs-backed) — do not add feature-local `date.util.ts` files. API payloads use `YYYY-MM-DDTHH:mm:ss` (DB is `timestamp without time zone`); the iCal export is the only exception and uses `DateUtil.formatIcalDateTime` with a timezone offset.
- Strict TS (`strict`, `noImplicitOverride`, `strictTemplates`, `isolatedModules`). 4-space indent, single quotes, 4-space indent per `.editorconfig`.
- Angular Material theming lives in SCSS partials under `src/styles/` (`_theme.scss`, `_css-variables.scss`, `_material-palettes.scss`, `_breakpoints.scss`); `src/styles.scss` is the global entry point, component styles are SCSS. Material's `--mat-sys-*` tokens are the base; `_css-variables.scss` only derives app-specific aliases (surfaces/text/borders) from them, so components switch light/dark automatically.
- Mobile floating action buttons use the shared classes in `src/styles/_floating-actions.scss` (`.mobile-fab-bar`, `.mobile-fab-group-*`, `.mobile-fab-surface-button`, `.mobile-fab-primary-button`, `.mobile-fab-active-button`) and `fab.fab-clearance` for bottom spacing. Never add per-module FAB positioning/colors.
- Every routed feature page keeps the home/module-switch button reachable from its toolbar (plus the shared mobile FAB bar where the toolbar has no home action), so subpages never trap the user.
- Routed detail pages show the record name as a centered toolbar title, use a labeled back button next to the module switch, and keep compact metadata beside the title (e.g. a small member-count badge); only use a separate info bar when metadata is too large for the toolbar.
- Feature category tags come from the feature detail model's whitelist; chips resolve ids against it, dialogs keep the selection in their form service, and separate category endpoints are orchestrated by the page.
- Fixed-height shell: the document never scrolls (`html`/`body` get `overflow: hidden` + `overscroll-behavior: none`); pages are `height: 100vh; height: 100dvh;` and own their inner scroll containers (`overscroll-behavior-y: contain` on edge scroll areas). Details: `.github/instructions/08-styling-and-theming.md` → *Page height & document scroll*.
- Keep TypeScript files single-purpose: pure logic → feature `logic/`, mappings → feature `mappers/`, config/constants → feature `utilities/`, dialog forms → `<name>-form.service.ts` next to the dialog (see `11-code-organization-and-splitting.md`).
- Small, single-file Material wrappers live flat in `src/app/shared/ui/` (inline `template`/`styles`); larger reusable widgets stay in `shared/components/` — see `.github/instructions/04-components.md` → *Single-file UI wrappers*.
- New shared UI components in `src/app/shared/ui/` should be preferred to keep design and code structure consistent across the application. Migrate existing usages opportunistically when touching a file anyway, but do not create dedicated refactoring-only changes that replace legacy components without other functional work.
- Dialogs are opened through `src/app/shared/services/dialog.service.ts` with a `compact`, `fullScreen` or `wide` layout; feature components continue to own their dialog content.
- Migrate existing dialog open calls to `DialogService` only when touching their component for other work; do not make a dedicated migration pass.
- Staged features register their lazy routes with minimal standalone page shells in the basis package so typecheck stays green; later packages fill the shells (see `03-project-structure.md` + `07-routing-and-auth.md`).
- Every page component lives in its own folder `pages/<page>/`. Children used by one page only go in `pages/<page>/components/`, children used by two or more pages in `pages/components/` (see `03-project-structure.md` + `11-code-organization-and-splitting.md`).
- Payloads/responses mirroring backend records keep the backend name (`CreateBoardRequest`, `BoardModel`) — no local `Dto` suffix (see `02-naming-conventions.md` + `06-http-and-models.md`).

## Deploy

- `dockerfile`: builds with Node 22 alpine, `npm install --legacy-peer-deps` (required — peer dep conflicts), then serves `dist/multitool-frontend/browser/` via nginx.
- CI (`.github/workflows/ci.yml`): Node 22, `npm install --legacy-peer-deps`, `npm run build -- --configuration production` on main/dev pushes and PRs. Does not set `API_URL` today.
