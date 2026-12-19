import { HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';

export async function readBlobError(err: unknown): Promise<unknown> {
  if (!(err instanceof HttpErrorResponse) || !(err.error instanceof Blob)) return err;
  try {
    const body: unknown = JSON.parse(await err.error.text());
    return new HttpErrorResponse({
      error: body,
      headers: err.headers,
      status: err.status,
      statusText: err.statusText,
      url: err.url ?? undefined,
    });
  } catch {
    return err;
  }
}

export function rethrow(err: unknown): Observable<never> {
  return throwError(() => err);
}
