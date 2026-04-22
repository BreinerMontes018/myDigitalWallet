import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { db, auth } from 'src/app/core/firebase.config';
import { collection, addDoc } from 'firebase/firestore';

@Component({
  selector: 'app-add-card',
  templateUrl: './add-card.page.html',
  styleUrls: ['./add-card.page.scss'],
  standalone: false
})
export class AddCardPage {

  card = {
    name: '',
    number: '',
    expiry: '',
    cvc: ''
  };

  constructor(private router: Router) {}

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
    const clean = number.replace(/\s/g, '');

    if (clean.startsWith('4')) return 'VISA';

    const firstTwo = parseInt(clean.substring(0, 2));
    if (firstTwo >= 51 && firstTwo <= 55) return 'MASTERCARD';

    return 'UNKNOWN';
  }

  formatCardNumber(event: any) {
    let value = event.target.value.replace(/\D/g, '');
    value = value.substring(0, 16);
    value = value.replace(/(.{4})/g, '$1 ').trim();
    this.card.number = value;
  }

  formatPreviewNumber(number: string): string {
    if (!number) return 'XXXX XXXX XXXX XXXX';

    return number
      .replace(/\s/g, '')
      .replace(/(.{4})/g, '$1 ')
      .trim();
  }

  goBack() {
    this.router.navigate(['/home']);
  }

  goHome() {
    this.router.navigate(['/home']);
  }

  async saveCard() {
    const cleanNumber = this.card.number.replace(/\s/g, '');

    if (!this.validateCardNumber(cleanNumber)) {
      alert('Número inválido');
      return;
    }

    const type = this.getCardType(cleanNumber);
    const uid = auth.currentUser?.uid;

    if (!uid) {
      alert('Usuario no autenticado');
      return;
    }

    try {
      await addDoc(collection(db, 'cards'), {
        userId: uid,
        name: this.card.name,
        number: cleanNumber,
        expiry: this.card.expiry,
        cvc: this.card.cvc,
        type,
        createdAt: Date.now()
      });

      alert('Tarjeta guardada');
      this.router.navigate(['/home']);
    } catch (error) {
      console.error(error);
      alert('Error al guardar');
    }
  }
}