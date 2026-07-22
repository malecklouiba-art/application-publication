import type { ConfigService } from '@nestjs/config';
import { OAuthStateService } from './oauth-state.service';

function createService(secret = 'test-state-secret'): OAuthStateService {
  const config = { getOrThrow: () => secret } as unknown as ConfigService;
  return new OAuthStateService(config);
}

describe('OAuthStateService', () => {
  it('signs and verifies a round-trip payload', () => {
    const service = createService();
    const state = service.sign({ workspaceId: 'ws_1', userId: 'user_1', platform: 'INSTAGRAM' });
    const payload = service.verify(state);

    expect(payload.workspaceId).toBe('ws_1');
    expect(payload.userId).toBe('user_1');
    expect(payload.platform).toBe('INSTAGRAM');
  });

  it('rejects a tampered state', () => {
    const service = createService();
    const state = service.sign({ workspaceId: 'ws_1', userId: 'user_1', platform: 'FACEBOOK' });
    const [encoded] = state.split('.');
    const tampered = `${encoded}.tampered-signature`;

    expect(() => service.verify(tampered)).toThrow('Invalid OAuth state signature');
  });

  it('rejects a state signed with a different secret', () => {
    const state = createService('secret-a').sign({
      workspaceId: 'ws_1',
      userId: 'user_1',
      platform: 'SNAPCHAT',
    });

    expect(() => createService('secret-b').verify(state)).toThrow('Invalid OAuth state signature');
  });

  it('rejects a malformed state', () => {
    const service = createService();
    expect(() => service.verify('not-a-valid-state')).toThrow('Malformed OAuth state');
  });
});
