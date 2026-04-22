import { Injectable } from '@angular/core';
import { db } from '../firebase.config';
import {
  collection,
  addDoc,
  getDocs,
  doc,
  setDoc,
  getDoc,
  query,
  where,
  updateDoc,
  deleteDoc
} from 'firebase/firestore';

@Injectable({
  providedIn: 'root'
})
export class FirestoreService {

  async add(collectionName: string, data: any) {
    return await addDoc(collection(db, collectionName), data);
  }

  async getByUser(collectionName: string, userId: string) {
    const q = query(
      collection(db, collectionName),
      where('userId', '==', userId)
    );

    const snap = await getDocs(q);

    return snap.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  }

  async set(collectionName: string, docId: string, data: any) {
  const ref = doc(db, collectionName, docId);
  await setDoc(ref, data, { merge: true });
}

  async getById(collectionName: string, id: string) {
    const ref = doc(db, collectionName, id);
    const snap = await getDoc(ref);

    return snap.exists()
      ? { id: snap.id, ...snap.data() }
      : null;
  }

  async update(collectionName: string, id: string, data: any) {
    const ref = doc(db, collectionName, id);
    return await updateDoc(ref, data);
  }

  async delete(collectionName: string, id: string) {
    const ref = doc(db, collectionName, id);
    return await deleteDoc(ref);
  }
}