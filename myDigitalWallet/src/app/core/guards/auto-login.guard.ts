import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { auth } from '../firebase.config';

@Injectable({
  providedIn: 'root'
})
export class AutoLoginGuard implements CanActivate {

  constructor(private router: Router) {}

  canActivate(): boolean {
    const user = auth.currentUser;
    const appLocked = localStorage.getItem('appLocked');

    if (user && appLocked !== 'true') {
      this.router.navigate(['/home']);
      return false;
    }
    return true;
  }
}