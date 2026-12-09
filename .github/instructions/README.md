# Repository Conventions — Multitool Frontend

This folder is the **contract** for how code is written in this Angular 22 frontend. Before writing or changing code, read the file(s) that apply to your task and follow them. The rules describe the *desired* state — if existing code deviates, new code should still follow these rules (and, where cheap, old code should be migrated toward them).

These conventions build on the **official Angular style guide** (<https://angular.dev/style-guide>): anything the official guide covers that is not mentioned here should be followed as-is. Where the two disagree, **this folder wins** — repo consistency beats the generic recommendation. Within an existing file, never mix two styles for a cosmetic difference: prefer consistency with the surrounding code and migrate old code only when you are already touching it.

## Keeping these conventions current (must-do)

These rules are **not static** — they evolve together with the codebase. Whenever you make a **structural or architectural decision**, the conventions MUST be updated in the same commit, so the documentation and the code never drift apart. This applies to any change that establishes a reusable pattern or a new rule, for example:

- Centralizing a cross-cutting concern (e.g. moving snackbars/user feedback, forms, or components into a shared/centralized place).
- Introducing a new folder, responsibility bucket, or architectural pattern.
- Changing how components, services, or dialogs are structured or reused.
- Adding or renaming files/folders in a way future code should follow.
- Any decision that, if not documented, an agent could later get wrong or would have to rediscover.

**Rule of thumb:** if you had to *think* about how something should be structured, or you built something you would expect future code to mirror, stop and write it down here. Update the relevant file(s) in `.github/instructions/`, add new files when a new theme emerges, adjust the index in this README and the task→file map, and keep the quick summaries in `AGENTS.md` in sync — all in the same commit as the code change.

## Writing these conventions

- Describe the **rule and the pattern**, not a tour of the existing code. General patterns get a generic code example (`ComponentToImplementComponent`, `ServiceExampleService`), never "look at file X".
- Name a concrete file, class or token only when the rule is explicitly about that thing — e.g. the shared `DateUtil`, `SnackbarService` or a shared SCSS partial.
- Do not encode size limits. Splitting is driven by responsibilities, not line counts (see [11-code-organization-and-splitting.md](./11-code-organization-and-splitting.md)).
- The file name is the kebab-case form of its heading (`# State & Services` → `state-and-services.md`, `# Code Organization & Splitting` → `code-organization-and-splitting.md`). When a heading changes, rename the file and update every reference in the same commit.

## How to use this documentation

Decide what your change touches, then read the matching file(s):

| If your task involves… | Read |
| --- | --- |
| Anything at all (naming, structure, rules) | [01-angular-fundamentals.md](./01-angular-fundamentals.md) + [02-naming-conventions.md](./02-naming-conventions.md) |
| Creating/editing a **component** or dialog | [04-components.md](./04-components.md); shared dialog service structure: [03-project-structure.md](./03-project-structure.md) + [05-state-and-services.md](./05-state-and-services.md) |
| **State**, services, signals | [05-state-and-services.md](./05-state-and-services.md) |
| **HTTP**, models, DTOs | [06-http-and-models.md](./06-http-and-models.md) |
| **Routes**, guards, auth | [07-routing-and-auth.md](./07-routing-and-auth.md) |
| **Styling**, theming, SCSS | [08-styling-and-theming.md](./08-styling-and-theming.md) |
| **Dates**, localisation, German UI | [09-dates-and-localization.md](./09-dates-and-localization.md) |
| **Folder layout**, where code lives | [03-project-structure.md](./03-project-structure.md) |
| Staged feature rollout / lazy route shells | [03-project-structure.md](./03-project-structure.md) + [07-routing-and-auth.md](./07-routing-and-auth.md) |
| Child component placement (page-only vs shared) | [03-project-structure.md](./03-project-structure.md) + [11-code-organization-and-splitting.md](./11-code-organization-and-splitting.md) |
| Backend-aligned model names | [02-naming-conventions.md](./02-naming-conventions.md) + [06-http-and-models.md](./06-http-and-models.md) |
| Organizing/splitting code by **responsibility** | [11-code-organization-and-splitting.md](./11-code-organization-and-splitting.md) |
| **Snackbars**, error/success feedback | [12-snackbars-and-user-feedback.md](./12-snackbars-and-user-feedback.md) |
| **Drag & drop**, optimistic reorder | [03-project-structure.md](./03-project-structure.md#drag--drop-layout) + [05-state-and-services.md](./05-state-and-services.md#optimistic-updates) |
| **Committing**, verifying, building | [10-git-and-workflow.md](./10-git-and-workflow.md) |

## Index

| File | Content |
| --- | --- |
| [01-angular-fundamentals.md](./01-angular-fundamentals.md) | Framework basics: Angular 22, standalone, zoneless, change detection, DI, imports, formatting, TypeScript rules |
| [02-naming-conventions.md](./02-naming-conventions.md) | Detailed naming rules: components, directives/pipes, services, variables, functions, files/folders, enums/interfaces/classes, SCSS classes |
| [03-project-structure.md](./03-project-structure.md) | Folder layout, where each kind of code lives, shared dialog service, adding a new feature, CDK DnD layout |
| [04-components.md](./04-components.md) | Component conventions, templates, control flow, dialogs (incl. category selection), reusable form components, Material usage |
| [05-state-and-services.md](./05-state-and-services.md) | Signals, state management, state vs. HTTP service split, shared UI orchestration, optimistic updates |
| [06-http-and-models.md](./06-http-and-models.md) | HTTP services, API base URL, models/DTOs/enums, barrel exports, backend contract |
| [07-routing-and-auth.md](./07-routing-and-auth.md) | Lazy-loaded routes, guards, JWT interceptor, auth flow |
| [08-styling-and-theming.md](./08-styling-and-theming.md) | SCSS structure, class naming, breakpoints, CSS variables, dark mode, error colors |
| [09-dates-and-localization.md](./09-dates-and-localization.md) | Central `DateUtil`, dayjs, German locale, date/time formats, UI language |
| [10-git-and-workflow.md](./10-git-and-workflow.md) | Commands, verification, environment gotcha, commit message style |
| [11-code-organization-and-splitting.md](./11-code-organization-and-splitting.md) | Organizing code by responsibility: responsibility buckets, `mappers/`/`logic/`, form services, child components, when to split (and when not to) |
| [12-snackbars-and-user-feedback.md](./12-snackbars-and-user-feedback.md) | SnackbarService API, global HTTP error interceptor, `SKIP_HTTP_ERROR_SNACKBAR`, when to show success feedback |

## Quick reference

- **Framework**: Angular 22, standalone components, zoneless change detection, signals.
- **Style**: SCSS, 4-space indent, single quotes, Strict TypeScript.
- **UI language**: German.
- **Naming**: PascalCase classes, camelCase members/functions, UPPER_SNAKE_CASE constants, kebab-case files with type suffix (see [02](./02-naming-conventions.md)).
- **Verification**: `npm run build` or `npx tsc --noEmit -p tsconfig.app.json`.
- **Staged features**: lazy routes get minimal page shells in the basis package; later packages fill them.
- **Component folders**: one folder per page component; page-only children in `pages/<page>/components/`, shared children in `pages/components/`.
- **Shared UI wrappers**: small Material wrappers are single `.component.ts` files in `src/app/shared/ui/`; larger widgets stay in `shared/components/`.
- **Model names**: payloads/responses mirroring backend records keep the backend name (`CreateBoardRequest`, `BoardModel`).
- **No lint or test setup exists** — CI only builds.
