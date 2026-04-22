import { Injectable } from '@angular/core';
import { db, auth } from '../firebase.config';
import {
  collection,
  query,
  where,
  getDocs,
  orderBy,
  doc,
  updateDoc
} from 'firebase/firestore';

@Injectable({
  providedIn: 'root'
})
export class TransactionService {

  async getTransactions(): Promise<any[]> {
    const user = auth.currentUser;
    if (!user) return [];

    const q = query(
      collection(db, 'transactions'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const snap = await getDocs(q);

    return snap.docs.map(docu => {
      const data: any = docu.data();

      return {
        id: docu.id,
        ...data,
        emoji: data['emoji'] || null
      };
    });
  }

  async getByCard(cardLast4: string): Promise<any[]> {
    const user = auth.currentUser;
    if (!user) return [];

    const q = query(
      collection(db, 'transactions'),
      where('userId', '==', user.uid),
      where('cardLast4', '==', cardLast4),
      orderBy('createdAt', 'desc')
    );

    const snap = await getDocs(q);

    return snap.docs.map(docu => {
      const data: any = docu.data();

      return {
        id: docu.id,
        ...data,
        emoji: data['emoji'] || null
      };
    });
  }

  async getByDate(date: Date): Promise<any[]> {
    const user = auth.currentUser;
    if (!user) return [];

    const start = new Date(date);
    start.setHours(0, 0, 0, 0);

    const end = new Date(date);
    end.setHours(23, 59, 59, 999);

    const q = query(
      collection(db, 'transactions'),
      where('userId', '==', user.uid),
      where('createdAt', '>=', start.getTime()),
      where('createdAt', '<=', end.getTime()),
      orderBy('createdAt', 'desc')
    );

    const snap = await getDocs(q);

    return snap.docs.map(docu => {
      const data: any = docu.data();

      return {
        id: docu.id,
        ...data,
        emoji: data['emoji'] || null
      };
    });
  }

  async getByCardAndDate(cardLast4: string, date: Date): Promise<any[]> {
    const user = auth.currentUser;
    if (!user) return [];

    const start = new Date(date);
    start.setHours(0, 0, 0, 0);

    const end = new Date(date);
    end.setHours(23, 59, 59, 999);

    const q = query(
      collection(db, 'transactions'),
      where('userId', '==', user.uid),
      where('cardLast4', '==', cardLast4),
      where('createdAt', '>=', start.getTime()),
      where('createdAt', '<=', end.getTime()),
      orderBy('createdAt', 'desc')
    );

    const snap = await getDocs(q);

    return snap.docs.map(docu => {
      const data: any = docu.data();

      return {
        id: docu.id,
        ...data,
        emoji: data['emoji'] || null
      };
    });
  }

  async updateTransactionEmoji(transactionId: string, emoji: string): Promise<void> {
    const ref = doc(db, 'transactions', transactionId);

    await updateDoc(ref, {
      emoji: emoji
    });
  }
}