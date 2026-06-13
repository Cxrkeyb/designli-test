import { NativeModules } from 'react-native';

/**
 * Wrapper del módulo nativo Kotlin `AppInfo` (ver
 * android/app/src/main/java/com/stockalertsmobile/appinfo/).
 * Demuestra integración con un Native Module propio (requisito del JD:
 * "Native models and Native UI components").
 */
export interface DeviceInfo {
  brand: string;
  model: string;
  systemVersion: string;
  appVersion: string;
}

interface AppInfoNativeModule {
  getDeviceInfo(): Promise<DeviceInfo>;
}

const { AppInfo } = NativeModules as { AppInfo?: AppInfoNativeModule };

export async function getDeviceInfo(): Promise<DeviceInfo | null> {
  if (!AppInfo) {
    return null;
  }
  try {
    return await AppInfo.getDeviceInfo();
  } catch {
    return null;
  }
}
