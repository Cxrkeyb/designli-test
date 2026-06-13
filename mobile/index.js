/**
 * @format
 */

import {AppRegistry} from 'react-native';
import messaging from '@react-native-firebase/messaging';
import App from './App';
import {name as appName} from './app.json';

// Handler de mensajes FCM en background/quit (debe registrarse fuera del componente).
messaging().setBackgroundMessageHandler(async remoteMessage => {
  console.log('FCM mensaje en background:', remoteMessage?.notification?.title);
});

AppRegistry.registerComponent(appName, () => App);
