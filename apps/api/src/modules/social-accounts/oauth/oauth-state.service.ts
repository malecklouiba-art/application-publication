import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import type { SocialPlatform } from '@app/database';

export interface OAuthStatePayload {
  workspaceId: string;
  userId: string;
  platform: SocialPlatform;
  nonce: string;
  issuedAt: number;
}

const STATE_TTL_MS = 10 * 60_000;

// Signs the OAuth `state` param so the callback can trust it without needing
// server-side session storage — the redirect round-trip through Meta/Snapchat
// carries everything needed, tamper-evident via HMAC.
@Injectable()
export class OAuthStateService {
  private readonly secret: string;

  constructor(config: ConfigService) {
    this.secret = config.getOrThrow<string>('oauth.stateSecret');
  }

  sign(payload: Omit<OAuthStatePayload, 'nonce' | 'issuedAt'>): string {
    const full: OAuthStatePayload = { ...payload, nonce: randomUUID(), issuedAt: Date.now() };
    const encoded = Buffer.from(JSON.stringify(full)).toString('base64url');
    const signature = this.computeSignature(encoded);
    return `${encoded}.${signature}`;
  }

  verify(state: string): OAuthStatePayload {
    const [encoded, signature] = state.split('.');
    if (!encoded || !signature) {
      throw new Error('Malformed OAuth state');
    }

    const expected = this.computeSignature(encoded);
    const signatureBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expected);
    if (
      signatureBuffer.length !== expectedBuffer.length ||
      !timingSafeEqual(signatureBuffer, expectedBuffer)
    ) {
      throw new Error('Invalid OAuth state signature');
    }

    const payload = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8'),
    ) as OAuthStatePayload;
    if (Date.now() - payload.issuedAt > STATE_TTL_MS) {
      throw new Error('OAuth state has expired');
    }

    return payload;
  }

  private computeSignature(encoded: string): string {
    return createHmac('sha256', this.secret).update(encoded).digest('base64url');
  }
}
