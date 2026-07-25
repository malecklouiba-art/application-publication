import { decryptToken, encryptToken } from './token-cipher';

describe('token-cipher', () => {
  const secret = 'a-dev-secret-that-is-not-32-bytes';

  it('round-trips a plaintext value', () => {
    const encrypted = encryptToken('super-secret-access-token', secret);
    expect(decryptToken(encrypted, secret)).toBe('super-secret-access-token');
  });

  it('produces a different ciphertext each time (random IV)', () => {
    const first = encryptToken('same-input', secret);
    const second = encryptToken('same-input', secret);
    expect(first).not.toBe(second);
  });

  it('fails to decrypt with the wrong secret', () => {
    const encrypted = encryptToken('super-secret-access-token', secret);
    expect(() => decryptToken(encrypted, 'a-different-secret')).toThrow();
  });

  it('rejects a malformed payload', () => {
    expect(() => decryptToken('not-a-valid-payload', secret)).toThrow('Malformed encrypted token');
  });
});
