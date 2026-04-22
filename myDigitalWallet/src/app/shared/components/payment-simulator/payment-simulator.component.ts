import { Component, Input } from '@angular/core';
import { PaymentService } from 'src/app/core/services/payment.service';
import { BiometricService } from 'src/app/core/services/biometric.service';
import { UserService } from 'src/app/core/services/user.service';
import { ToastService } from 'src/app/core/services/toast.service';
import { ModalController } from '@ionic/angular';

@Component({
  selector: 'app-payment-simulator',
  templateUrl: './payment-simulator.component.html',
  styleUrls: ['./payment-simulator.component.scss'],
  standalone: false
})
export class PaymentSimulatorComponent {

  @Input() amount: number = 0;
  @Input() merchant: string = '';
  @Input() card: any;

  state: 'confirm' | 'processing' | 'success' = 'confirm';

  constructor(
    private paymentService: PaymentService,
    private biometric: BiometricService,
    private userService: UserService,
    private toast: ToastService,
    private modalCtrl: ModalController
  ) {}

  async confirmPayment() {

    const user = await this.userService.getUser();

    // 🔐 BIOMETRÍA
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

    // 🔄 ANIMACIÓN
    this.state = 'processing';

    await new Promise(res => setTimeout(res, 2000));

    try {

      await this.paymentService.pay(
        this.amount,
        this.card,
        this.merchant // 🔥 CORREGIDO
      );

      this.state = 'success';

      this.toast.show('Pago realizado', 'success');

    } catch (error: any) {

      this.toast.show(error.message, 'danger');

      this.state = 'confirm';
    }
  }

  close() {
    this.modalCtrl.dismiss();
  }
}