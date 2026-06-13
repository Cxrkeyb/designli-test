import { Platform } from 'react-native';

/**
 * En desarrollo (Metro/__DEV__) apunta al backend local: en el emulador Android el
 * host del PC es 10.0.2.2; en iOS, localhost.
 * En release (APK) apunta al backend desplegado en Railway, para que conecte desde
 * cualquier dispositivo.
 */
const DEV_HOST = Platform.OS === 'android' ? '10.0.2.2' : 'localhost';
const DEV_URL = `http://${DEV_HOST}:8000`;
const PROD_URL = 'https://designli-test-production.up.railway.app';

export const API_BASE_URL = __DEV__ ? DEV_URL : PROD_URL;
export const WS_STOCKS_URL = `${API_BASE_URL}/stocks`;
export const WS_ALERTS_URL = `${API_BASE_URL}/alerts`;
