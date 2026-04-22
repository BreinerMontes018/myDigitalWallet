import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { UserService } from 'src/app/core/services/user.service';
import { auth } from 'src/app/core/firebase.config';
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  signInWithEmailAndPassword
} from 'firebase/auth';
import { ModalService } from 'src/app/core/services/modal.service';

@Component({
  selector: 'app-profile-modal',
  templateUrl: './profile-modal.component.html',
  styleUrls: ['./profile-modal.component.scss'],
  standalone: false
})
export class ProfileModalComponent implements OnInit {

  user: any = {
    firstName: '',
    lastName: '',
    biometricEnabled: false
  };

  loading: boolean = false;

  constructor(
    private modalService: ModalService,
    private userService: UserService,
    private router: Router
  ) {}

  async ngOnInit() {
    try {
      const data = await this.userService.getUser();

      if (data) {
        this.user = {
          ...this.user,
          ...data
        };
      }
    } catch (error) {
      console.error('Error cargando perfil:', error);
    }
  }

  get fullName(): string {
    return `${this.user.firstName || ''} ${this.user.lastName || ''}`.trim() || 'User';
  }

  get initials(): string {
    const first = this.user.firstName?.charAt(0) || '';
    const last = this.user.lastName?.charAt(0) || '';
    return (first + last).toUpperCase() || 'U';
  }

  async save() {
    try {
      this.loading = true;
      await this.userService.saveUser(this.user);
      await this.modalService.close();
    } catch (error) {
      console.error('Error guardando perfil:', error);
      alert('No se pudieron guardar los cambios');
    } finally {
      this.loading = false;
    }
  }

  async toggleBiometric(event: any) {
    const enable = event.detail.checked;
    const currentUser = auth.currentUser;

    if (!currentUser || !currentUser.email) {
      alert('Error de sesión');
      event.target.checked = false;
      return;
    }

    if (enable) {
      const password = prompt('Confirma tu contraseña');

      if (!password || !password.trim()) {
        event.target.checked = false;
        return;
      }

      const cleanPassword = password.trim();

      try {
        const credential = EmailAuthProvider.credential(
          currentUser.email,
          cleanPassword
        );

        try {
          await reauthenticateWithCredential(currentUser, credential);
        } catch (reauthError) {
          console.warn('Reauth falló, usando fallback con signIn:', reauthError);
          await signInWithEmailAndPassword(auth, currentUser.email, cleanPassword);
        }

        this.user.biometricEnabled = true;
        await this.userService.updateBiometric(true);

        localStorage.setItem('biometricLoginEnabled', 'true');
        localStorage.setItem('lastEmail', currentUser.email);

        alert('Biometría activada');
      } catch (error) {
        console.error('Error validando contraseña:', error);
        this.user.biometricEnabled = false;
        event.target.checked = false;
        alert('Contraseña incorrecta');
      }

    } else {
      try {
        this.user.biometricEnabled = false;
        await this.userService.updateBiometric(false);

        localStorage.removeItem('biometricLoginEnabled');
        localStorage.removeItem('lastEmail');

        alert('Biometría desactivada');
      } catch (error) {
        console.error('Error desactivando biometría:', error);
        this.user.biometricEnabled = true;
        event.target.checked = true;
        alert('No se pudo desactivar la biometría');
      }
    }
  }

async logout() {
  try {
    localStorage.setItem('appLocked', 'true');
    await this.modalService.close({ goLogin: true });
  } catch (error) {
    console.error('Error saliendo al login:', error);
    alert('No se pudo volver al login');
  }
}

  close() {
    this.modalService.close();
  }
}