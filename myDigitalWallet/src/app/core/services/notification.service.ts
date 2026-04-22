import { Injectable } from '@angular/core';
import {
  PushNotifications,
  Token,
  PushNotificationSchema,
  ActionPerformed
} from '@capacitor/push-notifications';
import { FirestoreService } from './firestore.service';
import { auth } from '../firebase.config';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  constructor(private firestore: FirestoreService) {}

  async initPush() {
    try {
      const permission = await PushNotifications.requestPermissions();

      if (permission.receive !== 'granted') {
        console.log('Permiso de notificaciones denegado');
        return;
      }

      await PushNotifications.removeAllListeners();

      PushNotifications.addListener('registration', async (token: Token) => {
        console.log('FCM TOKEN:', token.value);

        let user = auth.currentUser;

        if (!user) {
          await new Promise(res => setTimeout(res, 1000));
          user = auth.currentUser;
        }

        if (!user) {
          console.log('No hay usuario autenticado para guardar token');
          return;
        }

        await this.firestore.set('users', user.uid, {
          fcmToken: token.value
        });

        console.log('Token guardado en Firestore');
      });

      PushNotifications.addListener('registrationError', error => {
        console.log('Error registro push:', error);
      });

      PushNotifications.addListener('pushNotificationReceived', (notification: PushNotificationSchema) => {
        console.log('Push recibida:', notification);
      });

      PushNotifications.addListener('pushNotificationActionPerformed', (notification: ActionPerformed) => {
        console.log('Push pulsada:', notification);
      });

      await PushNotifications.register();

    } catch (error) {
      console.error('Error initPush:', error);
    }
  }
}