export interface AppConfig {
  apiPort: number;
  webUrl: string;
  databaseUrl: string;
  redisUrl: string;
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
}

export default (): AppConfig => ({
  apiPort: parseInt(process.env.API_PORT ?? '3001', 10),
  webUrl: process.env.WEB_URL ?? 'http://localhost:3000',
  databaseUrl: process.env.DATABASE_URL ?? '',
  redisUrl: process.env.REDIS_URL ?? 'redis://localhost:6379',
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
});
