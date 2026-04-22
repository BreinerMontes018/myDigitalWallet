import { Injectable } from '@angular/core';
import { ModalController } from '@ionic/angular';

@Injectable({
  providedIn: 'root'
})
export class ModalService {

  constructor(private modalCtrl: ModalController) {}

  async open(component: any, props: any = {}, options: any = {}) {
    const modal = await this.modalCtrl.create({
      component,
      componentProps: props,
      breakpoints: options.breakpoints || [0, 0.5, 0.9],
      initialBreakpoint: options.initialBreakpoint || 0.5
    });

    await modal.present();

    const { data } = await modal.onWillDismiss();
    return data;
  }

  async close(data?: any) {
    await this.modalCtrl.dismiss(data);
  }
}