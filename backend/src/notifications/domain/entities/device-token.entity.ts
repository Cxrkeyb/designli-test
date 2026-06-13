export type DevicePlatform = 'android' | 'ios' | 'web';

export class DeviceToken {
  id: string;
  userId: string;
  token: string;
  platform: DevicePlatform;
  createdAt: Date;
  updatedAt: Date;
}
