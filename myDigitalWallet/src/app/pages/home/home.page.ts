import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { auth } from 'src/app/core/firebase.config';

import { AuthService } from 'src/app/core/services/auth.service';
import { CardService } from 'src/app/core/services/card.service';
import { TransactionService } from 'src/app/core/services/transaction.service';
import { UserService } from 'src/app/core/services/user.service';

import { ProfileModalComponent } from 'src/app/shared/components/profile-modal/profile-modal.component';
import { ModalService } from 'src/app/core/services/modal.service';

@Component({
  standalone: false,
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
})
export class HomePage {

  userName: string = '';
  cards: any[] = [];
  balance: number = 0;
  loading: boolean = true;

  groupedTransactions: Record<string, any[]> = {};

  constructor(
    private router: Router,
    private authService: AuthService,
    private cardService: CardService,
    private transactionService: TransactionService,
    private userService: UserService,
    private modalService: ModalService
  ) {}

  async openProfile() {
    const result = await this.modalService.open(
      ProfileModalComponent,
      {},
      {
        breakpoints: [0, 0.75, 0.95],
        initialBreakpoint: 0.95
      }
    );

    if (result?.goLogin) {
      localStorage.setItem('appLocked', 'true');
      await this.router.navigate(['/login']);
    }
  }

  async ionViewWillEnter() {
    this.loading = true;

    const user = auth.currentUser;

    if (user) {
      this.userName = user.email?.split('@')[0] || '';

      const cards = await this.cardService.getCards();
      const defaultCard = localStorage.getItem('defaultCard');

      if (defaultCard) {
        const parsed = JSON.parse(defaultCard);
        const others = cards.filter(c => c.number !== parsed.number);
        this.cards = [parsed, ...others];
      } else {
        this.cards = cards;
      }

      const profile: any = await this.userService.getUser();
      this.balance = profile?.balance || 0;

      await this.loadTransactions();
    }

    this.loading = false;
  }

  groupByDate(transactions: any[]): Record<string, any[]> {
    const groups: Record<string, any[]> = {};

    transactions.forEach(tx => {
      const date = new Date(tx.createdAt);

      const key = date.toLocaleDateString('es-CO', {
        day: 'numeric',
        month: 'long'
      });

      if (!groups[key]) {
        groups[key] = [];
      }

      groups[key].push(tx);
    });

    return groups;
  }

  async loadTransactions() {
    const data = await this.transactionService.getTransactions();
    this.groupedTransactions = this.groupByDate(data);
    console.log('AGRUPADAS:', this.groupedTransactions);
  }

  goToTransactions() {
    this.router.navigate(['/transactions']);
  }

  goToAddCard() {
    this.router.navigate(['/add-card']);
  }

  goToChangeCard() {
    this.router.navigate(['/change-card']);
  }

  goToPayment() {
    this.router.navigate(['/payment']);
  }

  async logout() {
    await this.authService.logout();
    this.router.navigate(['/login'], { replaceUrl: true });
  }
}