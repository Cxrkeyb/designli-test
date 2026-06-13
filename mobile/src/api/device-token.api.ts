import { api } from './client';

export async function registerDeviceToken(
  token: string,
  platform: 'android' | 'ios' = 'android',
): Promise<void> {
  await api.post('/api/device-tokens', { token, platform });
}
