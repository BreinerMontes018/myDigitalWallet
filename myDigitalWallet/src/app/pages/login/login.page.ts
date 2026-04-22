import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { auth } from 'src/app/core/firebase.config';

import { AuthService } from 'src/app/core/services/auth.service';
import { NotificationService } from 'src/app/core/services/notification.service';
import { BiometricService } from 'src/app/core/services/biometric.service';
import { UserService } from 'src/app/core/services/user.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false
})
export class LoginPage implements OnInit {

  email: string = '';
  password: string = '';
  loading: boolean = false;
  canUseBiometric: boolean = false;

  constructor(
    private authService: AuthService,
    private notificationService: NotificationService,
    private biometricService: BiometricService,
    private userService: UserService,
    private router: Router
  ) {}

  ngOnInit() {
    this.checkBiometricState();
  }

  ionViewWillEnter() {
    this.checkBiometricState();
  }

  checkBiometricState() {
    const biometricFlag = localStorage.getItem('biometricLoginEnabled');
    const lastEmail = localStorage.getItem('lastEmail');
    const appLocked = localStorage.getItem('appLocked');

    console.log('biometricFlag:', biometricFlag);
    console.log('lastEmail:', lastEmail);
    console.log('appLocked:', appLocked);

    if (biometricFlag === 'true' && lastEmail && appLocked === 'true') {
      this.email = lastEmail;
      this.canUseBiometric = true;
    } else {
      this.canUseBiometric = false;
    }
  }

  async login() {
  if (!this.email || !this.password) {
    alert('Completa email y contraseña');
    return;
  }

  this.loading = true;

  try {
    const result = await this.authService.login(this.email, this.password);

    const profile: any = await this.userService.getUserByUid(result.user.uid);

    if (profile?.biometricEnabled) {
      localStorage.setItem('biometricLoginEnabled', 'true');
      localStorage.setItem('lastEmail', this.email);
    }

    localStorage.removeItem('appLocked');

    await this.notificationService.initPush();
    await this.router.navigate(['/home']);

  } catch (error: any) {
    console.error('ERROR LOGIN:', error);
    alert(error?.message || 'Error al iniciar sesión');
  } finally {
    this.loading = false;
  }
}
  async loginGoogle() {
  try {
    const user = await this.authService.loginWithGoogle();

    const profile: any = await this.userService.getUserByUid(user.uid);

    if (profile?.biometricEnabled) {
      localStorage.setItem('biometricLoginEnabled', 'true');
      localStorage.setItem('lastEmail', user.email || '');
    }

    localStorage.removeItem('appLocked');

    await this.notificationService.initPush();
    await this.router.navigate(['/home']);

  } catch (error: any) {
    console.error('GOOGLE ERROR:', error);
    alert(error?.message || 'Error con Google');
  }
}

  async loginWithBiometric() {
    try {
      const enabled = localStorage.getItem('biometricLoginEnabled');
      const lastEmail = localStorage.getItem('lastEmail');
      const appLocked = localStorage.getItem('appLocked');

      if (enabled !== 'true' || !lastEmail || appLocked !== 'true') {
        alert('No hay biometría disponible');
        return;
      }

      const available = await this.biometricService.isAvailable();

      if (!available) {
        alert('Biometría no disponible');
        return;
      }

      const ok = await this.biometricService.authenticate();

      if (!ok) {
        alert('Autenticación fallida');
        return;
      }

      if (auth.currentUser) {
        localStorage.removeItem('appLocked');
        await this.router.navigate(['/home']);
        return;
      }

      alert('Debes iniciar sesión primero una vez con tus credenciales');
    } catch (error) {
      console.error('BIOMETRIC ERROR:', error);
      alert('Error con biometría');
    }
  }
}