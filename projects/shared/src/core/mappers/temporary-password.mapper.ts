import type {
  RenewalLinkStateResponse,
  RenewalTokenRequest,
  TemporaryPasswordRequestedResponse,
} from '@api-models';
import type {
  TemporaryPasswordLink,
  TemporaryPasswordRequested,
} from '../models/temporary-password.model';

export class TemporaryPasswordMapper {
  static toRequest(token: string): RenewalTokenRequest {
    return { token };
  }

  static fromStateResponse(r: RenewalLinkStateResponse): TemporaryPasswordLink {
    return {
      state: r.state ?? 'RENEWABLE',
      validUntil: r.validUntil ? new Date(r.validUntil) : undefined,
    };
  }

  static fromRequestedResponse(r: TemporaryPasswordRequestedResponse): TemporaryPasswordRequested {
    return { expiresAt: r.expiresAt ? new Date(r.expiresAt) : undefined };
  }
}
