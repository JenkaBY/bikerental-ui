import { afterEach, describe, expect, it } from 'vitest';
import { oidcConfig } from './auth.config';

const ORIGIN = 'https://br-preview.example.org';

function setBase(href: string): void {
  document.head.querySelector('base')?.remove();
  const base = document.createElement('base');
  base.href = href;
  document.head.appendChild(base);
}

describe('oidcConfig return addresses', () => {
  afterEach(() => {
    document.head.querySelector('base')?.remove();
    sessionStorage.clear();
  });

  it('platform returns to its base without a locale segment', () => {
    setBase(`${ORIGIN}/platform/en/`);
    const config = oidcConfig('bike-rental-platform');
    expect(config.redirectUrl).toBe(`${ORIGIN}/platform/`);
    expect(config.postLogoutRedirectUri).toBe(`${ORIGIN}/platform/`);
  });

  it('platform keeps a deployment prefix', () => {
    setBase(`${ORIGIN}/bikerental-ui/platform/ru/`);
    expect(oidcConfig('bike-rental-platform').redirectUrl).toBe(
      `${ORIGIN}/bikerental-ui/platform/`,
    );
  });

  it('business app returns to {slug}/{app}/login/callback without a locale', () => {
    setBase(`${ORIGIN}/preview_zozhik/admin/en/`);
    const config = oidcConfig('bike-rental-admin');
    expect(config.configId).toBe('oidc-bike-rental-admin-preview_zozhik');
    expect(config.redirectUrl).toBe(`${ORIGIN}/preview_zozhik/admin/login/callback`);
    expect(config.postLogoutRedirectUri).toBe(`${ORIGIN}/preview_zozhik/admin`);
  });

  it('REGRESSION: does not require the page address to equal redirectUrl to detect a callback', () => {
    setBase(`${ORIGIN}/preview_zozhik/admin/en/`);
    expect(oidcConfig('bike-rental-admin').checkRedirectUrlWhenCheckingIfIsCallback).toBe(false);
    setBase(`${ORIGIN}/platform/en/`);
    expect(oidcConfig('bike-rental-platform').checkRedirectUrlWhenCheckingIfIsCallback).toBe(false);
  });
});
