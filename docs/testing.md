# Testing (Vitest)

> The MVP rule in [AGENTS.md](../AGENTS.md) → *Testing* applies: no tests are written or updated unless explicitly asked.

- Test files: `*.spec.ts` alongside source. Use `vi.fn()` (not `jasmine.spyOn`).
- Don't test services that just wrap `HttpClient` calls; do test all components and custom service logic.
- Provide stubs via `TestBed.configureTestingModule` `providers` — never `spyOn` Angular internals.
- Dialog tests inject `MAT_DIALOG_DATA` and `MatDialogRef` as value providers.
- Split error-path tests into a separate `*.error.spec.ts` file when error handling is non-trivial.

```typescript
await TestBed.configureTestingModule({
  imports: [EquipmentTypeDialogComponent],
  providers: [
    { provide: EquipmentTypeService, useValue: makeService() },
    { provide: MatDialogRef, useValue: { close: vi.fn() } },
    { provide: MAT_DIALOG_DATA, useValue: {} },
    { provide: MatSnackBar, useValue: { open: vi.fn() } },
  ],
}).compileComponents();
```

The Playwright smoke suite is in `e2e/`. It runs against a real backend with the `dev` profile, without API mocks; see
[development.md](development.md#commands).
