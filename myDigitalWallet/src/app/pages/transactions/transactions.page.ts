import { Component, OnInit } from '@angular/core';
import { TransactionService } from 'src/app/core/services/transaction.service';
import { CardService } from 'src/app/core/services/card.service';
import { ModalService } from 'src/app/core/services/modal.service';
import { ChangeCardPage } from '../change-card/change-card.page';

@Component({
  selector: 'app-transactions',
  templateUrl: './transactions.page.html',
  styleUrls: ['./transactions.page.scss'],
  standalone: false
})
export class TransactionsPage implements OnInit {

  transactions: any[] = [];
  filtered: any[] = [];

  cards: any[] = [];
  selectedCard: any = null;
  selectedDate: string = '';

  total: number = 0;

  constructor(
    private txService: TransactionService,
    private cardService: CardService,
    private modalService: ModalService
  ) {}

  async ngOnInit() {
    await this.loadCards();
    await this.loadTransactions();
    this.filterToday();
  }

  async loadCards() {
    this.cards = await this.cardService.getCards();

    const defaultCard = localStorage.getItem('defaultCard');

    if (defaultCard) {
      const parsed = JSON.parse(defaultCard);
      const found = this.cards.find(c => c.number === parsed.number);
      this.selectedCard = found || this.cards[0] || null;
    } else {
      this.selectedCard = this.cards[0] || null;
    }
  }

  async loadTransactions() {
    this.transactions = await this.txService.getTransactions();
  }

  getTxDate(createdAt: any): Date {
    if (createdAt?.seconds) {
      return new Date(createdAt.seconds * 1000);
    }
    return new Date(createdAt);
  }

  getCardLast4(card: any): string {
    if (!card?.number) return '';
    return card.number.slice(-4);
  }

  selectCard(event: any) {
    const selectedNumber = event.detail.value;
    this.selectedCard = this.cards.find(card => card.number === selectedNumber) || null;
    this.applyFilters();
  }

  filterToday() {
    const today = new Date();
    this.selectedDate = today.toISOString();
    this.applyFilters();
  }

  filterByDate(date: string) {
    this.selectedDate = date;
    this.applyFilters();
  }

  applyFilters() {
    let result = [...this.transactions];

    // 🔥 filtrar por tarjeta seleccionada
    if (this.selectedCard) {
      const last4 = this.getCardLast4(this.selectedCard);
      result = result.filter(tx => tx.cardLast4 === last4);
    }

    // 🔥 filtrar por fecha
    if (this.selectedDate) {
      const selected = new Date(this.selectedDate);

      result = result.filter(tx => {
        const txDate = this.getTxDate(tx.createdAt);

        return (
          txDate.getFullYear() === selected.getFullYear() &&
          txDate.getMonth() === selected.getMonth() &&
          txDate.getDate() === selected.getDate()
        );
      });
    }

    this.filtered = result;
    this.calculateTotal();
  }

  calculateTotal() {
    this.total = this.filtered.reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
  }

  async onEmojiSelected(data: { transactionId: string; emoji: string }) {
    await this.txService.updateTransactionEmoji(data.transactionId, data.emoji);

    this.filtered = this.filtered.map(tx => {
      if (tx.id === data.transactionId) {
        return { ...tx, emoji: data.emoji };
      }
      return tx;
    });

    this.transactions = this.transactions.map(tx => {
      if (tx.id === data.transactionId) {
        return { ...tx, emoji: data.emoji };
      }
      return tx;
    });
  }

  async openCardSelector() {
  const result = await this.modalService.open(
    ChangeCardPage,
    { asModal: true },
    {
      breakpoints: [0, 0.8, 0.95],
      initialBreakpoint: 0.95
    }
  );

  if (result?.selectedCard) {
    this.selectedCard = result.selectedCard;
    this.applyFilters();
  }
}
}