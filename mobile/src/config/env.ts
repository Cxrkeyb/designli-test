import { Platform } from 'react-native';

/**
 * URL base del backend.
 *
 * En el emulador de Android, `localhost` apunta al propio emulador, por lo que el
 * host del PC se accede vía 10.0.2.2. En iOS sí se puede usar localhost.
 * Si pruebas en un dispositivo físico, reemplaza por la IP LAN de tu máquina.
 */
const DEV_HOST = Platform.OS === 'android' ? '10.0.2.2' : 'localhost';

export const API_BASE_URL = `http://${DEV_HOST}:8000`;
export const WS_STOCKS_URL = `${API_BASE_URL}/stocks`;
export const WS_ALERTS_URL = `${API_BASE_URL}/alerts`;
