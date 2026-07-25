import { validateEnv } from './env.validation';

function validEnv(overrides: Record<string, string> = {}): Record<string, string> {
  return {
    JWT_ACCESS_SECRET: 'a-sufficiently-long-secret',
    JWT_REFRESH_SECRET: 'another-sufficiently-long-secret',
    OAUTH_STATE_SECRET: 'yet-another-long-secret',
    TOKEN_ENCRYPTION_KEY: 'a-final-long-secret-value',
    ...overrides,
  };
}

describe('validateEnv', () => {
  it('passes through a valid environment unchanged', () => {
    const env = validEnv();
    expect(validateEnv(env)).toBe(env);
  });

  it('rejects a missing secret', () => {
    const env = validEnv({ JWT_ACCESS_SECRET: '' });
    expect(() => validateEnv(env)).toThrow(/JWT_ACCESS_SECRET/);
  });

  it('rejects the .env.example placeholder value', () => {
    const env = validEnv({ TOKEN_ENCRYPTION_KEY: 'change-me' });
    expect(() => validateEnv(env)).toThrow(/TOKEN_ENCRYPTION_KEY/);
  });

  it('rejects a secret that is too short', () => {
    const env = validEnv({ OAUTH_STATE_SECRET: 'short' });
    expect(() => validateEnv(env)).toThrow(/OAUTH_STATE_SECRET/);
  });

  it('reports every violation at once', () => {
    const env = validEnv({ JWT_ACCESS_SECRET: '', JWT_REFRESH_SECRET: 'short' });
    try {
      validateEnv(env);
      throw new Error('expected validateEnv to throw');
    } catch (error) {
      const message = (error as Error).message;
      expect(message).toMatch(/JWT_ACCESS_SECRET/);
      expect(message).toMatch(/JWT_REFRESH_SECRET/);
    }
  });
});
