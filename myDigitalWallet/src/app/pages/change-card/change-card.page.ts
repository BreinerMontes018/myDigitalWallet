import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { auth } from 'src/app/core/firebase.config';
import { NgZone } from '@angular/core';
import { CardService } from 'src/app/core/services/card.service';
import { ModalService } from 'src/app/core/services/modal.service';

@Component({
  selector: 'app-change-card',
  templateUrl: './change-card.page.html',
  styleUrls: ['./change-card.page.scss'],
  standalone: false
})
export class ChangeCardPage {

  @Input() asModal: boolean = false;

  cards: any[] = [];
  activeIndex: number = 0;
  loading: boolean = true;

  constructor(
    private router: Router,
    private cardService: CardService,
    private zone: NgZone,
    private modalService: ModalService
  ) {}

  async ionViewWillEnter() {
    this.loading = true;

    const user = auth.currentUser;

    if (user) {
      const data = await this.cardService.getCards();
      this.cards = [...data];
    }

    this.loading = false;
  }

  onSlideChange(event: any) {
    const swiper = event.target.swiper;

    if (swiper) {
      this.activeIndex = swiper.activeIndex;
    }
  }

  async setDefaultCard() {
    const selected = this.cards[this.activeIndex];

    this.cardService.setDefaultCard(selected);

    if (this.asModal) {
      await this.modalService.close({ selectedCard: selected });
      return;
    }

    this.router.navigate(['/home']);
  }

  goBack() {
    if (this.asModal) {
      this.modalService.close();
      return;
    }

    this.router.navigate(['/home']);
  }
}