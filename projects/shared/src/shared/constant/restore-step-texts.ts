type StepText = (clientSlug: string) => string;

const STEP_TEXTS: Readonly<Record<string, StepText>> = {
  'tenants.restore_run.step.suspend.title': () =>
    $localize`:@@tenants.restore_run.step.suspend.title:Suspend the business`,
  'tenants.restore_run.step.suspend.instruction': (clientSlug) =>
    $localize`:@@tenants.restore_run.step.suspend.instruction:Suspend ${clientSlug}:clientSlug: from its page in the platform with a reason that names this restore and the incident. Its people are stopped and their sessions end. Mark this step done only when the business shows SUSPENDED.`,
  'tenants.restore_run.step.wait_publications.title': () =>
    $localize`:@@tenants.restore_run.step.wait_publications.title:Wait for pending events`,
  'tenants.restore_run.step.wait_publications.instruction': () =>
    $localize`:@@tenants.restore_run.step.wait_publications.instruction:Run the command on the server console. It waits until no incomplete event publication mentions the business, so no listener is still writing for it, and stops with an error if that does not happen in time.`,
  'tenants.restore_run.step.safety_export.title': () =>
    $localize`:@@tenants.restore_run.step.safety_export.title:Take a safety export`,
  'tenants.restore_run.step.safety_export.instruction': (clientSlug) =>
    $localize`:@@tenants.restore_run.step.safety_export.instruction:Request an export of ${clientSlug}:clientSlug: as it is now from its page in the platform and download it before going further. It is the way to recover records created after the backup.`,
  'tenants.restore_run.step.restore_aside.title': () =>
    $localize`:@@tenants.restore_run.step.restore_aside.title:Restore the backup aside`,
  'tenants.restore_run.step.restore_aside.instruction': () =>
    $localize`:@@tenants.restore_run.step.restore_aside.instruction:Load the chosen nightly dump into a new scratch database beside the live one. The live database is not touched.`,
  'tenants.restore_run.step.dry_run.title': () =>
    $localize`:@@tenants.restore_run.step.dry_run.title:Rehearse the replacement`,
  'tenants.restore_run.step.dry_run.instruction': () =>
    $localize`:@@tenants.restore_run.step.dry_run.instruction:Run the whole replacement with every check and roll it back. Review the report and paste it into this step.`,
  'tenants.restore_run.step.restore_client.title': () =>
    $localize`:@@tenants.restore_run.step.restore_client.title:Replace the records of the business`,
  'tenants.restore_run.step.restore_client.instruction': () =>
    $localize`:@@tenants.restore_run.step.restore_client.instruction:Replace every record of the business with its record in the backup, in one transaction. Changes made after the backup are lost. The transaction is rolled back when any check fails. Paste the printed report into this step.`,
  'tenants.restore_run.step.rebuild_analytics.title': () =>
    $localize`:@@tenants.restore_run.step.rebuild_analytics.title:Rebuild the reports`,
  'tenants.restore_run.step.rebuild_analytics.instruction': (clientSlug) =>
    $localize`:@@tenants.restore_run.step.rebuild_analytics.instruction:Start the analytics rebuild of ${clientSlug}:clientSlug: from its page in the platform and read its comparison: the rebuilt reports must agree with the restored books.`,
  'tenants.restore_run.step.drop_scratch_db.title': () =>
    $localize`:@@tenants.restore_run.step.drop_scratch_db.title:Drop the scratch database`,
  'tenants.restore_run.step.drop_scratch_db.instruction': () =>
    $localize`:@@tenants.restore_run.step.drop_scratch_db.instruction:Drop the scratch database: it holds a full copy of every business. Resume the business only after the run is finished.`,
};

export function restoreStepText(code: string, fallback: string, clientSlug: string): string {
  const text = STEP_TEXTS[code];
  return text ? text(clientSlug) : fallback;
}
