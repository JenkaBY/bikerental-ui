# Generated API client

`npm run generate:api` runs `ng-openapi` with `projects/shared/config/openapi.config.ts`. It reads the spec of a running
backend (`http://localhost:8080/v3/api-docs/all`) and overwrites `projects/shared/src/core/api/generated/`. Never edit
that folder by hand; deleting an orphaned file (below) is the one exception.

## Check after every regeneration

A green compile does not prove the call sites are still right. All of these have happened here:

1. **Shifted positional arguments.** Service methods take query parameters by position. When one is removed from the
   middle or reordered, callers can pass values into the wrong parameter without a compile error. Compare the new
   signature of every changed method with its calls in `core/state/`, `core/mappers/` and `core/api/`.
2. **Orphaned files.** The generator does not delete a service whose endpoints are gone. The file keeps compiling
   because of its `@ts-nocheck` header. Delete it, together with its export in `generated/services/index.ts` if there
   is one.
3. **Moved or renamed methods.** A backend tag change moves methods to another service (`IdentityService.me()` became
   `UsersService.me()`), and unrelated renames arrive in the same run (`createDraft()` became `initDraft()` with a
   required body). Move the callers to the new method.

Useful commands:

```bash
git diff --stat -- projects/shared/src/core/api/generated
git diff -- projects/shared/src/core/api/generated/services
```

## Responses the spec describes wrongly

For some endpoints the spec declares a single object while the backend returns an array or a page, for example
`GET /api/business-settings` and its change history. The stores cast such a response (`response as unknown as …`) before
mapping it. To find them:

```bash
git grep -n "as unknown as" -- projects/shared/src/core/state
```

When the backend fixes a schema, remove the matching cast.
