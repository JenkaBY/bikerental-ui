import { HttpClient, HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { BASE_PATH_DEFAULT, CLIENT_CONTEXT_TOKEN_DEFAULT } from '../generated/tokens';
import { suppressErrorNotification } from '../../errors/http-error-context';
import { RestoreRunMapper } from '../../mappers/restore-run.mapper';
import type {
  RestoreRun,
  RestoreRunFinish,
  RestoreRunStart,
  RestoreStepCompletion,
  RestoreStepKey,
} from '../../models/restore-run.model';
import type { ClientRestoreRunResponse } from './restore-run-api.model';

@Injectable({ providedIn: 'root' })
export class RestoreRunService {
  private readonly http = inject(HttpClient);
  private readonly basePath = inject(BASE_PATH_DEFAULT);

  list(slug: string): Observable<RestoreRun[]> {
    return this.http
      .get<ClientRestoreRunResponse[]>(this.url(slug), { context: RestoreRunService.context() })
      .pipe(map((runs) => runs.map(RestoreRunMapper.fromResponse)));
  }

  start(slug: string, write: RestoreRunStart): Observable<RestoreRun> {
    return this.http
      .post<ClientRestoreRunResponse>(this.url(slug), RestoreRunMapper.toStartRequest(write), {
        context: RestoreRunService.context(),
      })
      .pipe(map(RestoreRunMapper.fromResponse));
  }

  completeStep(
    slug: string,
    runId: string,
    step: RestoreStepKey,
    write: RestoreStepCompletion,
  ): Observable<RestoreRun> {
    return this.http
      .post<ClientRestoreRunResponse>(
        `${this.url(slug)}/${runId}/steps/${step}/complete`,
        RestoreRunMapper.toCompleteRequest(write),
        { context: RestoreRunService.context() },
      )
      .pipe(map(RestoreRunMapper.fromResponse));
  }

  finish(slug: string, runId: string, write: RestoreRunFinish): Observable<RestoreRun> {
    return this.http
      .post<ClientRestoreRunResponse>(
        `${this.url(slug)}/${runId}/finish`,
        RestoreRunMapper.toFinishRequest(write),
        { context: RestoreRunService.context() },
      )
      .pipe(map(RestoreRunMapper.fromResponse));
  }

  private url(slug: string): string {
    return `${this.basePath}/api/platform/clients/${encodeURIComponent(slug)}/restore-runs`;
  }

  private static context(): HttpContext {
    return suppressErrorNotification().set(CLIENT_CONTEXT_TOKEN_DEFAULT, 'default');
  }
}
