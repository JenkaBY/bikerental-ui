import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { Observable, of, Subscription } from 'rxjs';
import { catchError, finalize, tap } from 'rxjs/operators';
import { RestoreRunService } from '../api/restore-run/restore-run.service';
import type {
  RestoreRun,
  RestoreRunFinish,
  RestoreRunStart,
  RestoreStepCompletion,
  RestoreStepKey,
} from '../models/restore-run.model';

@Injectable()
export class ClientRestoreRunsStore {
  private readonly service = inject(RestoreRunService);

  private readonly _slug = signal<string | null>(null);
  private readonly _runs = signal<readonly RestoreRun[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal(false);
  private readonly _saving = signal(false);
  private sub?: Subscription;

  readonly runs = computed(() => this._runs());
  readonly loading = computed(() => this._loading());
  readonly error = computed(() => this._error());
  readonly saving = computed(() => this._saving());
  readonly activeRun = computed(() => this._runs().find((r) => r.status === 'IN_PROGRESS') ?? null);
  readonly pastRuns = computed(() => this._runs().filter((r) => r.status !== 'IN_PROGRESS'));

  constructor() {
    inject(DestroyRef).onDestroy(() => this.sub?.unsubscribe());
  }

  load(slug: string): void {
    if (this._slug() !== slug) this._runs.set([]);
    this._slug.set(slug);
    this._loading.set(true);
    this._error.set(false);
    this.sub?.unsubscribe();
    this.sub = this.service
      .list(slug)
      .pipe(
        catchError(() => {
          this._error.set(true);
          return of(null);
        }),
        finalize(() => this._loading.set(false)),
      )
      .subscribe((runs) => {
        if (runs) this._runs.set(runs);
      });
  }

  reload(): void {
    const slug = this._slug();
    if (slug) this.load(slug);
  }

  start(slug: string, write: RestoreRunStart): Observable<RestoreRun> {
    return this.save(this.service.start(slug, write));
  }

  completeStep(
    slug: string,
    runId: string,
    step: RestoreStepKey,
    write: RestoreStepCompletion,
  ): Observable<RestoreRun> {
    return this.save(this.service.completeStep(slug, runId, step, write));
  }

  finish(slug: string, runId: string, write: RestoreRunFinish): Observable<RestoreRun> {
    return this.save(this.service.finish(slug, runId, write));
  }

  private save(request: Observable<RestoreRun>): Observable<RestoreRun> {
    this._saving.set(true);
    return request.pipe(
      tap((run) => this.upsert(run)),
      finalize(() => this._saving.set(false)),
    );
  }

  private upsert(run: RestoreRun): void {
    this._runs.update((runs) =>
      runs.some((r) => r.id === run.id)
        ? runs.map((r) => (r.id === run.id ? run : r))
        : [run, ...runs],
    );
  }
}
