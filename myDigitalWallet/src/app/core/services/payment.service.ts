import { Injectable } from '@angular/core';
import { auth } from '../firebase.config';
import { FirestoreService } from './firestore.service';
import { HttpService } from './http.service';
import { faker } from '@faker-js/faker';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {

  constructor(
    private firestore: FirestoreService,
    private http: HttpService
  ) {}

  async pay(amount: number, card: any, merchant: string) {
    const currentUser = auth.currentUser;
    if (!currentUser) throw new Error('No user');

    await this.firestore.add('transactions', {
      userId: currentUser.uid,
      cardId: card?.createdAt || '',
      cardLast4: card?.number?.slice(-4) || '',
      cardType: card?.type || '',
      merchant,
      amount,
      type: 'payment',
      createdAt: Date.now(),
      emoji: null
    });

    await this.sendNotification(currentUser.uid, amount, merchant);

    return true;
  }

  generateFakePayment() {
    return {
      merchant: faker.company.name(),
      amount: faker.number.float({
        min: 10,
        max: 200,
        fractionDigits: 2
      })
    };
  }

  async sendNotification(userId: string, amount: number, merchant: string) {
    try {
      const user: any = await this.firestore.getById('users', userId);
      console.log('USUARIO FIRESTORE:', user);

      if (!user?.fcmToken) {
        console.log('No hay fcmToken guardado');
        return;
      }

      const loginResponse = await this.http.post('/user/login', {
        email: 'breiner.montespetro@unicolombo.edu.co',
        password: 'breiner18'
      });

      console.log('LOGIN BACKEND:', loginResponse);

      const jwt = loginResponse?.data?.access_token;

      if (!jwt) {
        console.log('No se obtuvo JWT del backend');
        return;
      }

      const payload = {
        token: user.fcmToken,
        notification: {
          title: 'Pago Exitoso',
          body: `Has realizado un pago de $${amount} en ${merchant}`
        },
        android: {
          priority: 'high',
          data: {
            type: 'payment'
          }
        }
      };

      console.log('PAYLOAD NOTIFICACION:', payload);

      const response = await this.http.post(
        '/notifications/',
        payload,
        {
          Authorization: jwt
        }
      );

      console.log('RESPUESTA ENVIO:', response);
      console.log('Notificación enviada');
    } catch (error) {
      console.log('Error enviando notificación:', error);
    }
  }
}