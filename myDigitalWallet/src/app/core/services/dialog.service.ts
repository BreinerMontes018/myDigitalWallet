import { Injectable } from '@angular/core';
import { AlertController } from '@ionic/angular';

@Injectable({
  providedIn: 'root'
})
export class DialogService {

  constructor(private alertCtrl: AlertController) {}

  async confirm(title: string, message: string): Promise<boolean> {

    return new Promise(async (resolve) => {

      const alert = await this.alertCtrl.create({
        header: title,
        message,
        buttons: [
          {
            text: 'Cancelar',
            role: 'cancel',
            handler: () => resolve(false)
          },
          {
            text: 'Aceptar',
            handler: () => resolve(true)
          }
        ]
      });

      await alert.present();
    });
  }
}