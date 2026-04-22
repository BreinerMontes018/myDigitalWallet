import { Injectable } from '@angular/core';
import { BiometricAuth } from '@aparajita/capacitor-biometric-auth';

@Injectable({
  providedIn: 'root'
})
export class BiometricService {

  async isAvailable(): Promise<boolean> {
    try {
      const result = await BiometricAuth.checkBiometry();
      console.log('CHECK BIOMETRIA:', result);
      return !!result?.isAvailable;
    } catch (e) {
      console.log('ERROR CHECK BIOMETRIA:', e);
      return false;
    }
  }

  async authenticate(): Promise<boolean> {
    try {
      const result = await BiometricAuth.authenticate({
        reason: 'Confirma tu identidad para continuar',
        cancelTitle: 'Cancelar',
        allowDeviceCredential: true
      });

      console.log('RESULTADO BIOMETRIA:', result);

      // Si llega aqui la autenticación fue exitosa
      return true;

    } catch (error) {
      console.log('BIOMETRIC ERROR:', error);
      return false;
    }
  }
}