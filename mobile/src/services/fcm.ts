import { PermissionsAndroid, Platform } from 'react-native';
import messaging, {
  FirebaseMessagingTypes,
} from '@react-native-firebase/messaging';
import { registerDeviceToken } from '../api/device-token.api';
import { useToastStore } from '../store/toast.store';
import { openStock } from '../navigation/navigationRef';

const platform = Platform.OS === 'ios' ? 'ios' : 'android';

/**
 * Solicita permiso de notificaciones (Android 13+ requiere POST_NOTIFICATIONS en
 * runtime; iOS usa la API de messaging).
 */
async function requestPermission(): Promise<boolean> {
  if (Platform.OS === 'android' && Platform.Version >= 33) {
    const result = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
    );
    return result === PermissionsAndroid.RESULTS.GRANTED;
  }
  const authStatus = await messaging().requestPermission();
  return (
    authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
    authStatus === messaging.AuthorizationStatus.PROVISIONAL
  );
}

/** Al tocar la notificación, navega al detalle del símbolo de la alerta. */
function handleOpen(message: FirebaseMessagingTypes.RemoteMessage | null): void {
  const symbol = message?.data?.symbol;
  if (typeof symbol === 'string' && symbol) openStock(symbol);
}

/**
 * Inicializa FCM tras el login: pide permiso, registra el token, muestra un banner
 * in-app en primer plano y navega al detalle al tocar la notificación.
 * @returns función de limpieza de los listeners.
 */
export async function initFcm(): Promise<() => void> {
  try {
    const granted = await requestPermission();
    if (!granted) {
      console.warn('FCM: permiso de notificaciones denegado');
      return () => {};
    }

    const token = await messaging().getToken();
    await registerDeviceToken(token, platform);

    const unsubscribeRefresh = messaging().onTokenRefresh((newToken) => {
      void registerDeviceToken(newToken, platform);
    });

    // Push en primer plano → banner in-app propio.
    const unsubscribeMessage = messaging().onMessage((remoteMessage) => {
      const { title, body } = remoteMessage.notification ?? {};
      if (title || body) {
        useToastStore.getState().show({
          title: title ?? 'Alerta',
          body: body ?? '',
        });
      }
    });

    // Tap en la notificación (app en background) → navega al detalle.
    const unsubscribeOpen = messaging().onNotificationOpenedApp(handleOpen);
    // App abierta desde estado "quit" por la notificación.
    void messaging().getInitialNotification().then(handleOpen);

    return () => {
      unsubscribeRefresh();
      unsubscribeMessage();
      unsubscribeOpen();
    };
  } catch (err) {
    console.warn('FCM init falló:', err);
    return () => {};
  }
}
