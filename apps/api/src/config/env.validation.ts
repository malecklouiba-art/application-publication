const REQUIRED_SECRETS = [
  'JWT_ACCESS_SECRET',
  'JWT_REFRESH_SECRET',
  'OAUTH_STATE_SECRET',
  'TOKEN_ENCRYPTION_KEY',
] as const;

const MIN_SECRET_LENGTH = 16;
const PLACEHOLDER_VALUES = new Set(['', 'change-me', 'changeme']);

// Runs once at boot (wired into ConfigModule.forRoot's `validate`) so a
// deploy with a missing or still-default secret fails immediately and
// loudly, instead of silently signing JWTs / encrypting tokens with an
// empty or guessable key (configuration.ts otherwise falls back to '' for
// every one of these — a valid empty string that would boot without error).
export function validateEnv(env: Record<string, unknown>): Record<string, unknown> {
  const errors: string[] = [];

  for (const key of REQUIRED_SECRETS) {
    const raw = env[key];
    const value = typeof raw === 'string' ? raw.trim() : '';

    if (PLACEHOLDER_VALUES.has(value.toLowerCase())) {
      errors.push(`${key} is missing (or still set to the .env.example placeholder)`);
    } else if (value.length < MIN_SECRET_LENGTH) {
      errors.push(`${key} must be at least ${MIN_SECRET_LENGTH} characters long`);
    }
  }

  if (errors.length > 0) {
    throw new Error(
      ['Refusing to start: insecure environment configuration.', ...errors.map((e) => `  - ${e}`)].join(
        '\n',
      ),
    );
  }

  return env;
}
