import {
  HttpClient,
  HttpContext,
  provideHttpClient,
  withInterceptors,
  withXhr,
} from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { environment } from '../../environments/environment';
import { CurrentPointStore } from '../state/current-point.store';
import { UserStore } from '../state/user.store';
import { acceptLanguageInterceptor } from './accept-language.interceptor';
import { POINT_SLUG_HEADER, pointInterceptor, SKIP_POINT_SCOPE } from './point.interceptor';

describe('request header interceptors', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  const slug = signal<string | null>('POINT-A');
  const locale = signal('ru');

  beforeEach(() => {
    slug.set('POINT-A');
    locale.set('ru');
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(
          withXhr(),
          withInterceptors([acceptLanguageInterceptor, pointInterceptor]),
        ),
        provideHttpClientTesting(),
        { provide: UserStore, useValue: { locale } },
        { provide: CurrentPointStore, useValue: { currentSlug: slug } },
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
  });

  describe('acceptLanguageInterceptor', () => {
    it('sends the user locale on absolute and relative API urls', () => {
      http.get(`${environment.apiUrl}/api/rentals`).subscribe();
      http.get('/api/customers').subscribe();

      const absolute = backend.expectOne(`${environment.apiUrl}/api/rentals`);
      const relative = backend.expectOne('/api/customers');
      expect(absolute.request.headers.get('Accept-Language')).toBe('ru');
      expect(relative.request.headers.get('Accept-Language')).toBe('ru');
      absolute.flush({});
      relative.flush({});
    });

    it('does not touch non-API requests', () => {
      http.get('/assets/logo.svg').subscribe();

      const request = backend.expectOne('/assets/logo.svg');
      expect(request.request.headers.has('Accept-Language')).toBe(false);
      request.flush({});
    });
  });

  describe('pointInterceptor', () => {
    it('scopes API requests to the current point', () => {
      http.get('/api/rentals').subscribe();

      const request = backend.expectOne('/api/rentals');
      expect(request.request.headers.get(POINT_SLUG_HEADER)).toBe('POINT-A');
      request.flush({});
    });

    it('sends no point header while no point is selected', () => {
      slug.set(null);
      http.get('/api/rentals').subscribe();

      const request = backend.expectOne('/api/rentals');
      expect(request.request.headers.has(POINT_SLUG_HEADER)).toBe(false);
      request.flush({});
    });

    it('honours the SKIP_POINT_SCOPE context flag', () => {
      http
        .get('/api/points', { context: new HttpContext().set(SKIP_POINT_SCOPE, true) })
        .subscribe();

      const request = backend.expectOne('/api/points');
      expect(request.request.headers.has(POINT_SLUG_HEADER)).toBe(false);
      request.flush({});
    });

    it('does not scope non-API requests', () => {
      http.get('/assets/logo.svg').subscribe();

      const request = backend.expectOne('/assets/logo.svg');
      expect(request.request.headers.has(POINT_SLUG_HEADER)).toBe(false);
      request.flush({});
    });
  });
});
