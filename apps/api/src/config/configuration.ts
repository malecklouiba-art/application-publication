export interface AppConfig {
  apiPort: number;
  webUrl: string;
  publicApiUrl?: string;
  databaseUrl: string;
  redisUrl: string;
  gemini: {
    apiKey: string;
    model: string;
  };
  jwt: {
    accessSecret: string;
    refreshSecret: string;
    accessExpiresIn: string;
    refreshExpiresIn: string;
  };
  oauth: {
    stateSecret: string;
    tokenEncryptionKey: string;
    meta: {
      clientId: string;
      clientSecret: string;
      redirectUri: string;
    };
    snapchat: {
      clientId: string;
      clientSecret: string;
      redirectUri: string;
    };
  };
  s3: {
    endpoint?: string;
    region: string;
    bucket: string;
    accessKeyId: string;
    secretAccessKey: string;
  };
}

export default (): AppConfig => ({
  apiPort: parseInt(process.env.API_PORT ?? '3001', 10),
  webUrl: process.env.WEB_URL ?? 'http://localhost:3000',
  publicApiUrl: process.env.PUBLIC_API_URL,
  databaseUrl: process.env.DATABASE_URL ?? '',
  redisUrl: process.env.REDIS_URL ?? 'redis://localhost:6379',
  gemini: {
    apiKey: process.env.GOOGLE_GEMINI_API_KEY ?? '',
    model: process.env.GOOGLE_GEMINI_MODEL ?? 'gemini-2.5-flash',
  },
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET ?? '',
    refreshSecret: process.env.JWT_REFRESH_SECRET ?? '',
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN ?? '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '30d',
  },
  oauth: {
    stateSecret: process.env.OAUTH_STATE_SECRET ?? '',
    tokenEncryptionKey: process.env.TOKEN_ENCRYPTION_KEY ?? '',
    meta: {
      clientId: process.env.META_CLIENT_ID ?? '',
      clientSecret: process.env.META_CLIENT_SECRET ?? '',
      redirectUri:
        process.env.META_REDIRECT_URI ?? 'http://localhost:3001/api/social-accounts/callback/meta',
    },
    snapchat: {
      clientId: process.env.SNAPCHAT_CLIENT_ID ?? '',
      clientSecret: process.env.SNAPCHAT_CLIENT_SECRET ?? '',
      redirectUri:
        process.env.SNAPCHAT_REDIRECT_URI ??
        'http://localhost:3001/api/social-accounts/callback/snapchat',
    },
  },
  s3: {
    endpoint: process.env.S3_ENDPOINT || undefined,
    region: process.env.S3_REGION ?? 'auto',
    bucket: process.env.S3_BUCKET ?? 'social-scheduler-media',
    accessKeyId: process.env.S3_ACCESS_KEY_ID ?? '',
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? '',
  },
});
