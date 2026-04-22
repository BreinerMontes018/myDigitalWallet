import { Injectable } from '@angular/core';
import { db, auth } from '../firebase.config';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { FirestoreService } from './firestore.service';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  constructor(private firestore: FirestoreService) {}

  async getUser() {
    const user = auth.currentUser;
    if (!user) return null;

    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);

    return snap.exists() ? snap.data() : null;
  }

  async saveUser(data: any) {
    const user = auth.currentUser;
    if (!user) return;

    const ref = doc(db, 'users', user.uid);

    await setDoc(ref, data, { merge: true });
  }

  async updateBiometric(enabled: boolean) {
    const user = auth.currentUser;
    if (!user) return;

    const ref = doc(db, 'users', user.uid);

    await updateDoc(ref, {
      biometricEnabled: enabled
    });
  }

  async updateBalance(amount: number) {
  const user = auth.currentUser;
  if (!user) return;

  const ref = doc(db, 'users', user.uid);

  const snap = await getDoc(ref);
  const data: any = snap.data();

  const currentBalance = data?.balance || 0;

  await updateDoc(ref, {
    balance: currentBalance - amount
  });
}
async getUserByUid(uid: string) {
    return await this.firestore.getById('users', uid);
  }
}