import { Injectable } from '@angular/core';
import { db, auth } from '../firebase.config';
import { collection, addDoc, query, where, getDocs } from 'firebase/firestore';

@Injectable({
  providedIn: 'root'
})
export class CardService {

  async getCards() {
    const user = auth.currentUser;

    if (!user) return [];

    const q = query(
      collection(db, 'cards'),
      where('userId', '==', user.uid)
    );

    const snap = await getDocs(q);

    const cards: any[] = [];

    snap.forEach(doc => cards.push(doc.data()));

    cards.sort((a, b) => {

  const dateA = a.createdAt?.seconds
    ? a.createdAt.seconds * 1000
    : a.createdAt || 0;

  const dateB = b.createdAt?.seconds
    ? b.createdAt.seconds * 1000
    : b.createdAt || 0;

  return dateB - dateA;

});

return cards;
  }

  async addCard(card: any) {
    const user = auth.currentUser;

    if (!user) throw new Error('No user');

    return await addDoc(collection(db, 'cards'), {
      ...card,
      userId: user.uid,
      createdAt: Date.now()
    });
  }

  validateCardNumber(cardNumber: string): boolean {
    let sum = 0;
    let shouldDouble = false;

    for (let i = cardNumber.length - 1; i >= 0; i--) {
      let digit = parseInt(cardNumber[i]);

      if (shouldDouble) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }

      sum += digit;
      shouldDouble = !shouldDouble;
    }

    return sum % 10 === 0;
  }

  getCardType(number: string): string {
    if (number.startsWith('4')) return 'VISA';

    const firstTwo = parseInt(number.substring(0, 2));
    if (firstTwo >= 51 && firstTwo <= 55) return 'MASTERCARD';

    return 'UNKNOWN';
  }

  setDefaultCard(card: any) {
  localStorage.setItem('defaultCard', JSON.stringify(card));
}

getDefaultCard() {
  const data = localStorage.getItem('defaultCard');
  return data ? JSON.parse(data) : null;
}
}