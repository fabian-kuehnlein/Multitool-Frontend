# Project Structure

## Layout

```
src/
├── main.ts                          # bootstrapApplication + appConfig
├── styles.scss                      # global entry point (registered in angular.json)
├── styles/                          # global/shared SCSS partials
│   ├── _breakpoints.scss            # shared breakpoint mixins
│   ├── _css-variables.scss          # light/dark theme CSS custom properties
│   ├── _floating-actions.scss       # shared mobile FAB bar + clearance mixin
│   ├── _material-palettes.scss      # Angular Material palette definitions
│   ├── _scrollbar.scss              # global scrollbar styling
│   └── _theme.scss                  # Angular Material theme configuration
├── environments/
│   ├── environment.ts               # base (always replaced via fileReplacements)
│   ├── environment.development.ts   # dev API base
│   └── environment.prod.ts          # prod API base (overwritten by scripts/set-env.js)
└── app/
    ├── app.config.ts                # root ApplicationConfig providers
    ├── app.routes.ts                # all routes, lazy-loaded
    ├── app.component.*              # root shell
    ├── core/                        # singletons used app-wide
    │   ├── auth/                    # guards, interceptors, pages, services
    │   ├── date/                    # dayjs Material DateAdapter
    │   ├── layout/                  # sidenav etc.
    │   └── services/                # global services (theme, media, snackbar, hotkey)
    ├── modules/                     # one folder per feature
    │   └── <feature>/               # kebab-case feature name
    │       ├── models/              # dtos/, enums/, metadata/, ui/ + index.ts barrel
    │       ├── mappers/             # pure data transformations (model ↔ DTO ↔ third-party)
    │       ├── logic/               # pure business rules & calculations
    │       ├── utilities/           # config/constants + tiny generic helpers (feature-specific)
    │       ├── pages/               # one folder per routed page
    │       │   ├── <page>/          # page component triple + page-only children
    │       │   │   └── components/  # used by this page only
    │       │   └── components/      # used by two or more pages
    │       └── services/            # <feature>-http.service.ts + <feature>.service.ts
    └── shared/                      # reusable across features
        ├── components/              # larger composed widgets (dialogs, form groups)
        ├── models/
        ├── services/
        ├── styles/                  # cross-feature SCSS partials
        ├── ui/                      # small single-file Material wrappers
        └── utilities/
```

> Organizing code across `mappers/`, `logic/`, `utilities/` and form services is covered in [11-code-organization-and-splitting.md](./11-code-organization-and-splitting.md).

## Rules

- **Feature modules** live under `src/app/modules/<feature>/` with kebab-case names.
- Each feature keeps its own `models/`, `mappers/`, `logic/`, `pages/`, `services/`, `utilities/`. Do **not** put feature code in `shared/`.
- **`core/`** holds app-wide singletons: auth, routing-adjacent pieces, layout, global services. It must not contain feature logic.
- **`shared/`** holds genuinely reusable pieces used by two or more features. If only one feature uses it, keep it in that feature. App-wide helpers belong here even before a second feature uses them when they are clearly cross-cutting — e.g. date handling lives in `shared/utilities/date.util.ts` (`DateUtil`) and must not be duplicated per feature (see [09-dates-and-localization.md](./09-dates-and-localization.md#central-date-utility)).
- **Shared dialog opening and sizing** lives in `shared/services/dialog.service.ts`. Feature components keep their own dialog components and pass them to the service with a layout (`compact`, `fullScreen`, or `wide`); do not add a generic dialog-content component.
- **`shared/ui/`** holds small, presentation-only wrappers around Angular Material (buttons, toolbar, ...). Each one is a single `*.component.ts` with inline `template`/`styles` — see [04-components.md](./04-components.md#single-file-ui-wrappers). Keep these files flat in `shared/ui/`; do not create a subfolder per wrapper (see [11-code-organization-and-splitting.md](./11-code-organization-and-splitting.md#what-not-to-split)). Larger composed widgets stay in `shared/components/`.
- **Routed components** (one per route) each get their own folder `<feature>/pages/<page>/` with `<page>.component.*`. Child components used by only that page go in `<feature>/pages/<page>/components/<name>/`; components used by two or more pages go in `<feature>/pages/components/<name>/`.
- **Models** live in `<feature>/models/`. When a feature grows, split into `dtos/`, `enums/`, `metadata/`, `ui/` subfolders and expose them through a barrel `models/index.ts`. Small features may keep a single `<name>.model.ts`.
- **HTTP vs. state**: every feature that talks to the backend has exactly two services — `<feature>-http.service.ts` (raw `HttpClient`) and `<feature>.service.ts` (signals/state). See [05-state-and-services.md](./05-state-and-services.md).
- **SCSS partials** for a page (`_desktop.scss`, `_mobile.scss`, optional `_theme.scss`) are co-located next to the page component. See [08-styling-and-theming.md](./08-styling-and-theming.md).
- **Global/shared SCSS** lives in `src/styles/`; `src/styles.scss` stays the single global entry point registered in `angular.json`. Never add new top-level `_*.scss` files directly under `src/`.
- Component files always travel together: `*.component.ts`, `*.component.html`, `*.component.scss`.
- Files are named by type suffix; full naming rules live in [02-naming-conventions.md](./02-naming-conventions.md#files--folders).
- **Feature first, never app-wide type folders.** Code is grouped by the
  feature/theme it serves (`modules/<feature>/`, `core/`, `shared/`) — there are
  no top-level folders like `src/app/components/` or `src/app/services/` that
  collect code by kind across features. Within a feature (and within `core/` and
  `shared/`), the responsibility buckets `models/`, `mappers/`, `logic/`,
  `pages/`, `services/`, `utilities/` apply — this is a **deliberate deviation**
  from the official Angular style guide's "avoid type-based directories" rule,
  kept for consistency with the rest of this codebase (see
  [11-code-organization-and-splitting.md](./11-code-organization-and-splitting.md)).
- **Keep folders scannable.** When a folder becomes hard to scan, split it into
  sub-folders — e.g. child components under `pages/<page>/components/<name>/`
  or `pages/components/<name>/` (two or more pages), models into `models/dtos/`,
  `models/enums/`, …
- **Staged features:** when a feature is delivered in several packages, add its
  lazy routes and minimal standalone page shells in the basis package so the
  typecheck stays green. The shells already follow the page-height rule; later
  packages fill them with the real UI.
- **Multi-page features:** Features with multiple routed views split into separate sub-pages under `pages/<page>/`:
  - `pages/kanban/`: Overview page with card grid (`components/board-card/`) and creation dialog (`components/board-dialog/` + `board-dialog-form.service.ts`).
  - `pages/board/`: Full-page board view (`/kanban/board/:boardId`) with back navigation and config shortcut.
  - `pages/board-config/`: Owner-only configuration (`/kanban/board/:boardId/config`) with sections for metadata, category whitelist, and members.
  - Every routed page of a feature keeps the module-switch (home) button reachable — in its toolbar, and in the shared mobile FAB bar when the toolbar has no home action. Subpages must not trap the user in one view.
  - Routed detail pages show the record name as a centered toolbar title with a labeled back button next to the module switch; compact metadata sits in a separate info bar below the toolbar.
  - Page-only DnD children live next to the routed page, e.g. `pages/board/components/kanban-column/`, `pages/board/components/kanban-card/` and a co-located `board-item-dialog/` + `board-item-dialog-form.service.ts`.
  - A dialog that serves several entity kinds on one page gets a neutral name (`board-item-dialog`), a discriminated `Data`/`Result` union, and one form service that applies kind-specific validators.

## Drag & drop layout

For CDK drag & drop on a board-like page:

- The page owns a single horizontal `cdkDropList` for the top-level items, wrapped in `cdkDropListGroup` so nested child lists do not connect accidentally. Dragging a top-level item is only possible through a `cdkDragHandle` in its header.
- Each top-level item component owns the vertical `cdkDropList` for its own children. Connect these child lists explicitly by their stable ids and emit drops together with the owning item; the page maps the drop to a service call.
- Pure index math (moving an item between lists, reordering top-level items, applying positions) belongs in the feature's `logic/` folder. The state service applies it optimistically and reloads data on failure (see [05-state-and-services.md](./05-state-and-services.md#optimistic-updates)).

## When adding a new feature

1. Create `src/app/modules/<feature>/` with `models/`, `mappers/`, `logic/`, `pages/`, `services/`, `utilities/`.
2. Add a folder `pages/<page>/` with the page component triple.
3. Register a lazy route in `app.routes.ts` (see [07-routing-and-auth.md](./07-routing-and-auth.md)).
4. Add the feature to the sidenav (`core/layout/sidenav/`).
