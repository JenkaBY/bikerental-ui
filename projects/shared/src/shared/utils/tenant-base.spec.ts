import { afterEach, describe, expect, it } from 'vitest';
import { adoptTenantBase, LOCALE_COOKIE, rememberLocaleFromBase } from './tenant-base';

function setBase(path: string): void {
  document.head.querySelector('base')?.remove();
  const base = document.createElement('base');
  base.href = `${window.location.origin}${path}`;
  document.head.appendChild(base);
}

function clearLocaleCookie(): void {
  document.cookie = `${LOCALE_COOKIE}=; path=/; max-age=0`;
}

function cookieValue(): string | undefined {
  return document.cookie
    .split('; ')
    .find((entry) => entry.startsWith(`${LOCALE_COOKIE}=`))
    ?.split('=')[1];
}

describe('adoptTenantBase', () => {
  afterEach(() => {
    document.head.querySelector('base')?.remove();
    history.replaceState(null, '', '/');
    clearLocaleCookie();
  });

  it('writes the locale into a locale-less callback address and keeps code and state', () => {
    setBase('/admin/en/');
    history.replaceState(null, '', '/preview_zozhik/admin/login/callback?code=c1&state=s1');

    expect(adoptTenantBase('admin')).toBe(true);

    expect(window.location.pathname).toBe('/preview_zozhik/admin/en/login/callback');
    expect(window.location.search).toBe('?code=c1&state=s1');
    expect(document.querySelector('base')?.getAttribute('href')).toBe('/preview_zozhik/admin/en/');
    expect(cookieValue()).toBe('en');
  });

  it('leaves an address that already carries the locale untouched', () => {
    setBase('/admin/ru/');
    history.replaceState(null, '', '/preview_zozhik/admin/ru/rentals?x=1');

    expect(adoptTenantBase('admin')).toBe(true);

    expect(window.location.pathname).toBe('/preview_zozhik/admin/ru/rentals');
    expect(window.location.search).toBe('?x=1');
    expect(cookieValue()).toBe('ru');
  });
});

describe('rememberLocaleFromBase', () => {
  afterEach(() => {
    document.head.querySelector('base')?.remove();
    clearLocaleCookie();
  });

  it('stores the locale carried by the base href', () => {
    setBase('/platform/ru/');
    rememberLocaleFromBase();
    expect(cookieValue()).toBe('ru');
  });

  it('stores nothing when the base carries no locale (dev server)', () => {
    setBase('/platform/');
    rememberLocaleFromBase();
    expect(cookieValue()).toBeUndefined();
  });
});
