import { Injectable } from '@angular/core';
import { auth } from '../firebase.config';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  UserCredential,
  GoogleAuthProvider,
  signInWithCredential
} from 'firebase/auth';
import { FirestoreService } from './firestore.service';
import { GoogleSignIn } from '@capawesome/capacitor-google-sign-in';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(private firestore: FirestoreService) {}

  async login(email: string, password: string): Promise<UserCredential> {
    try {
      return await signInWithEmailAndPassword(auth, email, password);
    } catch (error: any) {
      console.error('Error en login:', error);
      throw error;
    }
  }

  async register(email: string, password: string): Promise<UserCredential> {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);

      await this.firestore.set('users', result.user.uid, {
        email: result.user.email,
        firstName: '',
        lastName: '',
        biometricEnabled: false
      });

      return result;
    } catch (error: any) {
      console.error('Error en registro:', error);
      throw error;
    }
  }

  async logout(): Promise<void> {
    try {
      await signOut(auth);
      await GoogleSignIn.signOut().catch(() => {});
    } catch (error: any) {
      console.error('Error al cerrar sesión:', error);
      throw error;
    }
  }

  async loginWithGoogle() {
    try {
      const result = await GoogleSignIn.signIn();

      if (!result.idToken) {
        throw new Error('No se recibió idToken de Google');
      }

      const credential = GoogleAuthProvider.credential(result.idToken);
      const userCredential = await signInWithCredential(auth, credential);
      const user = userCredential.user;

      await this.firestore.set('users', user.uid, {
        email: user.email,
        firstName: user.displayName?.split(' ')[0] || '',
        lastName: user.displayName?.split(' ').slice(1).join(' ') || '',
        biometricEnabled: false
      });

      return user;
    } catch (error) {
      console.error('Google login error:', error);
      throw error;
    }
  }
}