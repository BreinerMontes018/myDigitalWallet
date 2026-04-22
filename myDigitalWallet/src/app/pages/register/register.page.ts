import { Component } from '@angular/core';
import { AuthService } from 'src/app/core/services/auth.service';
import { Router } from '@angular/router';
import { db } from 'src/app/core/firebase.config';
import { doc, setDoc } from 'firebase/firestore';
import { NotificationService } from 'src/app/core/services/notification.service';

@Component({
  standalone: false,
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
})
export class RegisterPage {

  user = {
    firstName: '',
    lastName: '',
    docType: '',
    docNumber: '',
    country: '',
    email: '',
    password: ''
  };

  loading: boolean = false;

  constructor(
    private auth: AuthService,
    private router: Router,
    private notificationService: NotificationService
  ) {}

  async register() {
    if (
      !this.user.firstName ||
      !this.user.lastName ||
      !this.user.docType ||
      !this.user.docNumber ||
      !this.user.country ||
      !this.user.email ||
      !this.user.password
    ) {
      alert('Completa todos los campos');
      return;
    }

    this.loading = true;

    try {
      const res = await this.auth.register(this.user.email, this.user.password);
      const uid = res.user.uid;

      await setDoc(doc(db, 'users', uid), {
        firstName: this.user.firstName,
        lastName: this.user.lastName,
        docType: this.user.docType,
        docNumber: this.user.docNumber,
        country: this.user.country,
        email: this.user.email,
        biometricEnabled: false
      }, { merge: true });

      // 🔥 registrar push y guardar token en Firestore
      await this.notificationService.initPush();

      await this.router.navigate(['/home']);

    } catch (error: any) {
      console.error(error);
      alert(error?.message || 'Error al registrar');
    } finally {
      this.loading = false;
    }
  }
}