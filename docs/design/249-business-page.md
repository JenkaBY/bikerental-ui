# #249 Business page: business details and business settings together

Status: design proposal for review. Audience: product owner, architect, developers.
Scope: admin app only (`projects/admin`). Operators never see the admin app, so they need no design here.

## 1. Problem and principle

A business administrator (role ADMIN) needs to see and edit their own business: display name, legal
name, registration number, business location, and the designated administrator. The admin app
already has **Business settings** (`projects/admin/src/app/business-settings/`): a page with
`app-segmented-tabs` in link mode, with the tabs **Settings** (`values`) and **History** (`history`).

The product owner treats business details and business settings as one thing. So the design puts
them on **one page, "Business"**. The details are the first tab, the settings and their history
come after it. There is no separate screen and no second nav item.

## 2. Information architecture

### Route and navigation

| Item | Before | After |
|---|---|---|
| Nav entry (`admin-layout.component.ts` NAV_ITEMS) | `Labels.BusinessSettingsNavLabel`, `business-settings`, icon `tune` | label **"Business"**, route `business`, icon `storefront` |
| Page route | `/business-settings/{values,history}` | `/business/{profile,settings,history}`; default child `profile` |
| Legacy URLs | — | `business-settings` → redirect to `business/settings`; `business-settings/history` → `business/history` (keeps bookmarks working) |

`storefront` is used because `store` already belongs to Points and `tune` now names the Settings tab.
The nav item stays in its current place in the list.

### Page structure (one page, three tabs)

```
/business
 ├─ profile   Profile    icon: badge      ← NEW: business details + administrator
 ├─ settings  Settings   icon: tune       ← existing BusinessSettingListComponent
 └─ history   History    icon: history    ← existing BusinessSettingHistoryComponent
```

The page component (today `business-settings-page.component.ts`, to be renamed `business-page`)
becomes the smart shell. It provides the existing stores (`BusinessSettingsStore`,
`BusinessSettingHistoryStore`, `PointAdminStore`, `SETTING_EDIT_STORE`) plus a new
`BusinessProfileStore` (GET/PUT `/api/business`). It renders:

1. `app-page-header` with no back button. The title is the business **display name**, and the
   identity slot holds the legal name plus a status chip, so every tab shows *whose* settings these are.
2. `app-segmented-tabs [tabs] linkMode` with three tabs.
3. `<router-outlet>`.

Because the header (the identity) sits above all tabs, details and settings read as one object.

### Alternatives rejected

- **A separate "Business profile" nav item or page.** The owner rejected this directly. It would
  also split "who we are" from "how we operate" and add a 15th nav entry.
- **One long scrolling page (details card on top, settings table below).** The settings table and
  the history table already get long. Stacking them hides the history and breaks the existing
  tab/URL model.
- **Details as a header card only, with no tab.** Too cramped for location and administrator. Edit
  would then need a dialog with no place to show the read view in full.
- **Putting "Profile" last.** Identity comes first. Settings are about something, so the subject goes first.

## 3. Profile tab layout (view mode)

The layout copies the platform read view `projects/platform/src/app/clients/client-overview.component.html`
(3-column `dl` sections with small uppercase section headings), so admin and platform look alike.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ Velo Rent Minsk                                        [Active]              │  app-page-header
│ Velo Rent LLC                                                                │  (identity slot)
├──────────────────────────────────────────────────────────────────────────────┤
│ [ Profile ]  [ Settings ]  [ History ]                                       │  app-segmented-tabs
├──────────────────────────────────────────────────────────────────────────────┤
│ BUSINESS               LOCATION                  ADMINISTRATOR               │
│ Display name           Business location         Velo Admin                  │
│  Velo Rent Minsk        Minsk, Belarus            admin.velo · a@velo.by     │
│ Legal name             Time zone                 [Change administrator]      │
│  Velo Rent LLC          Europe/Minsk                                         │
│ Registration number    Currency                  RECORD                      │
│  190000000              BYN                       Created 12 Mar 2026 10:00  │
│ Business address (slug)                           Updated 01 Dec 2026 14:12  │
│  velo-rent                                                                   │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                           [✎ Edit details]   │
└──────────────────────────────────────────────────────────────────────────────┘
```

- Time zone, currency and slug are shown **read-only** (the PUT does not carry them). The platform
  edit dialog already treats time zone as read-only in edit mode.
- An empty registration number shows `—`, as in client-overview.
- The administrator column shows display name, username and email. It resolves `administratorId`
  through `ManagedUserStore` (`projects/admin/src/app/users/`). If that user is not in the list, it
  shows "Unknown user" plus the id in mono text.

## 4. View vs edit: dialog, not inline

**Decision: edit in a `MatDialog`**, `BusinessDetailsDialogComponent`, opened by **Edit details**.

Rationale:
- AGENTS.md "Admin CRUD Pattern": admin edits go through `MatDialog` forms that close with `true`
  to trigger a reload. The settings tab already edits values in dialogs.
- The platform already has the same form in `client-form-dialog.component.html` and `client-form.ts`
  (`createClientForm`, `createGeoLocationGroup`, `applyServerErrors`, the stale-version banner).
  The admin dialog reuses that field set and that banner pattern, so both apps behave the same.
- The geo picker (`app-geo-location-fields`) is tall, and a dialog keeps the read view tidy.

Dialog layout (`min-w-[720px]`, 2-column grid, `fixed-subscripts`, like the platform dialog):

```
Edit business details
┌────────────────────────────────────────────────────────────┐
│ [stale banner, only after 409]                    [Reload] │
│ BUSINESS                                                   │
│ [Display name *            ] [Legal name *               ] │
│ [Registration number       ]                               │
│ BUSINESS LOCATION                                          │
│ The location must be in Belarus, the country this business │
│ was registered in.                                         │
│ <app-geo-location-fields>  country locked to original      │
│ [Time zone (read-only)]  [Currency (read-only)]            │
│ [form-level error summary, if any]                         │
├────────────────────────────────────────────────────────────┤
│                                  [Cancel]  [Save]          │
└────────────────────────────────────────────────────────────┘
```

- Fields: displayName (required, ≤200, no double spaces, same as the platform rules), legalName
  (required, ≤300), registrationNumber (optional, ≤50), location.
- **Country lock:** the country control of the geo group is prefilled and **disabled**, so the user
  picks only within the original country. The backend 422 is still handled (see section 6).
  Assumption: the original country = the country of the current `businessGeoLocationId`.
- Buttons: `app-cancel-button`, `app-save-button`. Save is disabled while the form is invalid or
  pristine, and while saving.
- The PUT is a full replace. The dialog sends the current `administratorId` unchanged and the
  `expectedVersion` from the loaded `ClientResponse`.

## 5. Administrator handover flow

The handover is a **separate action** with its own dialog. It is not a field in Edit details. A
dropdown buried in a form is too easy to change by accident, and this change has a big effect.

1. **Entry:** the **Change administrator** button (stroked, icon `swap_horiz`) in the Administrator column.
2. **Dialog "Change administrator"** (`BusinessAdministratorDialogComponent`):
   - Source: `ManagedUserStore` filtered to `status === 'ACTIVE'` and `roles` including `ADMIN`,
     without the current administrator. Use a `mat-select` showing display name, username and email,
     sorted by display name.
   - Empty source: no select. Show the empty message and a link to **Users** (route `users`), where
     they can grant ADMIN to someone first.
   - Step 2 (inline confirm inside the same dialog, after a user is picked and **Continue** is clicked):
     a summary "Velo Admin → Anna Petrova" and the consequence text. The primary button is **Change
     administrator**, not "Save", so the action is named.
3. **Request:** PUT `/api/business` with all current detail values, the new `administratorId` and `expectedVersion`.
4. **After success:** success toast, the dialog closes with `true`, the profile reloads, and the
   Administrator column shows the new person.

**Assumption (to confirm):** the current user keeps the ADMIN role and keeps access to this page.
Only the business's *designated administrator* changes, which is the contact the platform uses.
So the user is not signed out or redirected. If the backend ever revokes the role, the next 403
will route as it does today. See open question Q2.

## 6. States

| State | Behaviour |
|---|---|
| Loading (first load) | `mat-progress-bar` indeterminate under the tabs. Header shows a skeleton title. Profile columns are hidden. |
| Load error | Centered message plus **Retry** (same pattern as `business-setting-history.component.html`). |
| Empty | Not applicable: an admin always has a business. A missing optional field shows `—`. An unresolved administrator shows "Unknown user". |
| Saving | The dialog form and buttons are disabled. The Save button shows its spinner (`app-save-button`). The dialog cannot be closed by backdrop or Esc while saving. |
| Closed business (`status === 'CLOSED'`) | Edit details and Change administrator are hidden. A read-only hint appears under the columns. Settings tab: unchanged (follows its own rules). If the PUT returns `tenants.client.closed_not_editable` anyway: the dialog shows the error, closes, and the page reloads into read-only. |
| 409 `shared.resource.optimistic_lock` | The dialog stays open with the user's input kept. An amber banner (`role="alert"`) with **Reload** appears at the top, the same as the platform `ClientStaleVersion` banner. Reload refetches, puts the server values in, and shows the new version. Save stays disabled until the reload is done. |
| 422 `tenants.client.business_location_outside_country` | Bound to the location group (error text under the geo fields, like the platform `country` server error), using `params.country`. |
| 422 `tenants.client.administrator_invalid` | In the handover dialog: an error under the select, and the list is refreshed (that user may have been disabled meanwhile). In Edit details (the unchanged admin became invalid): a form summary error that points to Change administrator. |
| 422 field errors `errors[{field, code, params}]` | `applyServerErrors(form, apiError)` puts `server` errors on displayName / legalName / registrationNumber / location. Unmatched errors go to the summary block at the bottom of the form. |
| Generic / network / 5xx | `NotificationService.error(ErrorMessageResolver.resolve(...))`. The dialog stays open with input kept. |

All dialog requests use `suppressErrorNotification()` so the interceptor does not show a second toast
(AGENTS.md "API Error Handling"). The three new codes must be registered in `core/errors/error-code.ts`
and `error-messages.ts` if they are not there yet. `optimistic_lock` and `closed_not_editable` may already be registered by the platform.

## 7. UX copy (English source; add to `Labels` / `FormErrorMessages`, extract, add ru targets)

Reuse existing labels where they exist: `ClientDisplayName`, `ClientLegalName`,
`ClientRegistrationNumber`, `ClientBusinessLocation`, `ClientTimeZone`, `ClientCurrency`,
`ClientCreatedAt`, `ClientUpdatedAt`, `ClientStaleVersion`, `ClientReload`, `Retry`. New:

| Key (suggested) | English |
|---|---|
| BusinessNavLabel | Business |
| BusinessPageSubtitle | Your business details, how it operates, and every change made. |
| BusinessTabProfile | Profile |
| BusinessTabSettings | Settings *(rename of existing tab label, if it differs)* |
| BusinessTabHistory | History |
| BusinessSectionBusiness | Business |
| BusinessSectionLocation | Location |
| BusinessSectionAdministrator | Administrator |
| BusinessSectionRecord | Record |
| BusinessSlug | Business address |
| BusinessEditDetails | Edit details |
| BusinessEditDialogTitle | Edit business details |
| BusinessLocationCountryLocked | The location must be in {country}, the country this business was registered in. |
| BusinessReadOnlyFieldsHint | Time zone and currency are set when the business is registered. Contact support to change them. |
| BusinessDetailsSaved | Business details saved |
| BusinessClosedReadOnly | This business is closed. Its details can no longer be changed. |
| BusinessLoadError | Couldn't load your business details. |
| BusinessUnknownUser | Unknown user |
| BusinessChangeAdministrator | Change administrator |
| BusinessAdminDialogTitle | Change administrator |
| BusinessAdminSelectLabel | New administrator |
| BusinessAdminSelectHint | Only active users with the Admin role can be chosen. |
| BusinessAdminNoCandidates | There is no other active admin user. Give someone the Admin role in Users first. |
| BusinessAdminGoToUsers | Go to Users |
| BusinessAdminContinue | Continue |
| BusinessAdminConfirmText | {newName} will become the designated administrator of {business}. You keep your Admin role and access. |
| BusinessAdminConfirmAction | Change administrator |
| BusinessAdminChanged | {name} is now the administrator |
| Error: tenants.client.business_location_outside_country | The location must be in {country}. Choose a place in that country. |
| Error: tenants.client.administrator_invalid | This user can't be the administrator. They must be an active user with the Admin role. |
| Error: tenants.client.closed_not_editable | This business is closed and can't be edited. |
| Error: shared.resource.optimistic_lock | Someone else changed these details. Reload to see the latest version. Your changes are not saved yet. |
| FormErrorMessages.legalNameRequired / max | Legal name is required. / Legal name can be up to 300 characters. |
| FormErrorMessages.registrationNumberMaxLength | Registration number can be up to 50 characters. |

Note: the platform dialog uses `errors.serialNumberMaxLength` for the registration number. The admin
dialog should use a dedicated message instead.

## 8. Reuse map

| Need | Reuse |
|---|---|
| Header with identity | `app-page-header` (shared/components/page-header) |
| Tabs with routes | `app-segmented-tabs` `linkMode` (already used by the business-settings page) |
| Read view layout | the `dl` / section style from `platform/.../client-overview.component.html` |
| Form model and validators | `createClientForm` / `noConsecutiveSpacesValidator` from `platform/.../client-form.ts`. Move the shared parts into `@bikerental/shared` rather than importing across apps. |
| Location picker | `app-geo-location-fields` + `createGeoLocationGroup` (shared) |
| Stale banner | same markup and labels as the platform client-form-dialog |
| Buttons | `app-save-button`, `app-cancel-button`, `app-button` |
| Candidate list | `ManagedUserStore` (admin users) |
| Errors | `ApiErrorParser`, `ErrorMessageResolver`, `applyServerErrors`, `NotificationService`, `suppressErrorNotification()` |
| Status chip | the look of `platform/.../client-status-badge.component.ts` (consider promoting it to shared) |

Components stay under 200 lines TS / 100 lines HTML: the profile view, the details dialog and the
administrator dialog are separate dumb or dialog components. The page shell only provides stores.

## 9. Open questions for the product owner

1. **Name:** is "Business" the right nav and page name, or should it stay "Business settings" with
   a "Profile" tab? (Recommendation: "Business".)
2. **Handover consequences:** confirm that the previous administrator keeps the ADMIN role and full
   access. Does the new administrator get a notification email?
3. **Who can hand over:** any ADMIN, or only the current designated administrator? (The design
   assumes any ADMIN, as the endpoint allows.)
4. **Time zone and currency:** read-only forever for admins, or should they be requestable? Is the
   "Contact support" wording acceptable?
5. **Profile changes in History:** should detail and administrator changes appear in the History
   tab next to setting changes? That needs a backend history feed. Without it, History covers settings only.
6. **INACTIVE business:** editable by its admin (the design assumes yes; only CLOSED is read-only)?
7. **Country lock:** disable the country selector (proposed) or leave it open and rely on the 422?
