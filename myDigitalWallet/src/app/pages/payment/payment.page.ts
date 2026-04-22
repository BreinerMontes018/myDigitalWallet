import { Component, OnInit } from '@angular/core';
import { PaymentService } from 'src/app/core/services/payment.service';
import { BiometricService } from 'src/app/core/services/biometric.service';
import { UserService } from 'src/app/core/services/user.service';
import { CardService } from 'src/app/core/services/card.service';
import { Router } from '@angular/router';
import { DialogService } from 'src/app/core/services/dialog.service';
import { LoadingService } from 'src/app/core/services/loading.service';
import { ToastService } from 'src/app/core/services/toast.service';

@Component({
  selector: 'app-payment',
  templateUrl: './payment.page.html',
  styleUrls: ['./payment.page.scss'],
  standalone: false
})
export class PaymentPage implements OnInit {

  amount: number = 0;
  merchant: string = '';
  selectedCard: any = null;

  state: 'confirm' | 'processing' | 'success' = 'confirm';

  constructor(
    private paymentService: PaymentService,
    private biometric: BiometricService,
    private userService: UserService,
    private cardService: CardService,
    private router: Router,
    private toast: ToastService,
    private loading: LoadingService,
    private dialog: DialogService
  ) {}

  async ngOnInit() {

    this.selectedCard = await this.cardService.getDefaultCard();

    if (!this.selectedCard) {
      const cards = await this.cardService.getCards();
      this.selectedCard = cards[0];
    }

    const fake = this.paymentService.generateFakePayment();
    this.amount = fake.amount;
    this.merchant = fake.merchant;
  }

  async pay() {

    if (!this.amount || this.amount <= 0) {
      this.toast.show('Monto inválido', 'danger');
      return;
    }

    const confirm = await this.dialog.confirm(
      'Confirmar pago',
      `¿Deseas pagar $${this.amount}?`
    );

    if (!confirm) return;

    const user = await this.userService.getUser();


    if (user?.['biometricEnabled']) {

      const available = await this.biometric.isAvailable();

      if (!available) {
        this.toast.show('Biometría no disponible', 'warning');
        return;
      }

      const ok = await this.biometric.authenticate();

      if (!ok) {
        this.toast.show('Autenticación fallida', 'danger');
        return;
      }
    }

    await this.loading.show('Procesando pago...');

    try {

      this.state = 'processing';

      await new Promise(res => setTimeout(res, 2000));

      await this.paymentService.pay(
        this.amount,
        this.selectedCard,
        this.merchant
      );

      await this.loading.hide();

      this.state = 'success';

      this.toast.show('Pago realizado con éxito', 'success');

    } catch (error: any) {

      await this.loading.hide();

      this.toast.show(error.message, 'danger');

      this.state = 'confirm';
    }
  }

  goHome() {
    this.router.navigate(['/home']);
  }
}