export type TemporaryPasswordLinkState = 'PASSWORD_VALID' | 'RENEWABLE' | 'LIMIT_REACHED';

export interface TemporaryPasswordLink {
  readonly state: TemporaryPasswordLinkState;
  readonly validUntil?: Date;
}

export interface TemporaryPasswordRequested {
  readonly expiresAt?: Date;
}
