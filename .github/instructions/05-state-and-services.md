# State & Services

## Two-service split per feature

Every feature that talks to the backend has **exactly two services**:

1. `<feature>-http.service.ts` — thin wrapper around `HttpClient`. Knows URLs, params, and typed return types. Contains **no state, no logic** (see [06-http-and-models.md](./06-http-and-models.md)).
2. `<feature>.service.ts` — holds all signals/state and orchestrates calls. The components interact only with this service.

Components never touch the HTTP service directly and never hold server state themselves.

## State service pattern

```ts
@Injectable({ providedIn: 'root' })
export class ServiceExampleService {
    private readonly httpService = inject(ServiceExampleHttpService);

    // Private state signals
    private readonly _items = signal<ItemModel[]>([]);
    private readonly _loading = signal<boolean>(false);

    // Public read-only signals
    readonly items = this._items.asReadonly();
    readonly loading = this._loading.asReadonly();

    // Derived signals
    readonly visibleItems = computed(() =>
        this._items().filter((item) => item.isVisible),
    );
    readonly stats = computed(() => { /* ... */ });

    loadItems(): void { /* http call updates _items */ }
}
```

Conventions:

- State lives in **private** signals with an underscore prefix (`_items`).
- Expose them read-only via `.asReadonly()` without the underscore.
- Derived values are `computed()` signals, never plain fields.
- A `_loading` signal + `loading` readonly drives spinners/loading overlays in templates.
- Mutation is always immutable: `set`, `update` with a new array/object, never `.push()` on a signal-held array.
- Mark `@Injectable({ providedIn: 'root' })` unless the service genuinely needs per-instance scope (then provide it in a component `providers` array).

## Triggering loads

- Components call plain methods like `loadItems()`, `updateItem(id, dto)`, `toggleItem(id)`.
- The service subscribes internally and updates its signals on `next`/`error`. Keep the `finalize(() => this._loading.set(false))` or explicit `next`+`error` reset of the loading flag.
- On `error`, reset loading and (where sensible) show a message via `SnackbarService` or leave state untouched.

## Optimistic updates

For frequent UI operations such as drag & drop, update the state signals **before** the HTTP request. Angular CDK already moved the DOM, and without a matching signal update zoneless change detection can reset it on the next render.

- Keep the reorder/index calculation in `logic/` as a pure function; the state service applies the resulting immutable arrays to its signals.
- On failure, reload the authoritative state with the feature's `GET` method and show a specific German message through `SnackbarService`. Suppress the generic HTTP snackbar with `SKIP_HTTP_ERROR_SNACKBAR` so the user sees only one error.
- A successful request may reload as well; this keeps server-assigned positions canonical after the optimistic change.

## Where logic lives

- **Feature service**: state, data fetching, and orchestration. Keep it focused on those concerns — pure business rules belong in `logic/`, regardless of how long the service is.
- **Component**: view/UI orchestration only — sorting a list for display, opening dialogs, formatting for the template.
- **HTTP service**: no business logic.
- Pure logic goes to `logic/`, data transformations to `mappers/`, config/constants to `utilities/` (see [11-code-organization-and-splitting.md](./11-code-organization-and-splitting.md)).

## Derived state lives in the service

- Compute derived signals in the feature service via `computed()` — **once**. Components consume them; they do not re-derive the same values.
- If a component needs extra derived state that other components could need too, move it into the service rather than duplicating it.

## Caching

- Cheap caches are fine inside the state service (e.g. `lookupCache = new Map<string, ItemModel[]>()`).
- Prefer signals as the single source of truth; a `Map` cache is acceptable for keyed GET results that are re-fetched rarely.
- Server-computed aggregates (e.g. a running overtime total) can be cached in a signal for the lifetime of the view: fetch once, skip the request on repeat loads, and re-fetch (`force`) after any mutation that changes the underlying data.

## Cross-cutting shared state

- Global services used by multiple features live in `core/services/` or `shared/services/`.
- Never duplicate state that a shared service already provides (e.g. categories, breakpoint flags).
- Cross-cutting UI orchestration that is not state also belongs in `shared/services/` when reused app-wide. `DialogService` centralizes responsive dialog sizing; feature components still own their dialog content and pass it to the service.
