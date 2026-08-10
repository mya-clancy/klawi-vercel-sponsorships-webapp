import { collection, addDoc, getDocs, query, orderBy, serverTimestamp, deleteDoc, doc, updateDoc, getDoc } from 'firebase/firestore';
import { db } from './firebase';
import { Business, SponsorshipStatus } from '../types';

const BUSINESSES_COLLECTION = 'businesses';

export async function addBusiness(business: Business) {
  try {
    const docRef = await addDoc(collection(db, BUSINESSES_COLLECTION), {
      ...business,
      createdAt: serverTimestamp()
    });
    return docRef.id;
  } catch (error) {
    console.error("Error adding document: ", error);
    throw error;
  }
}

export async function getBusiness(id: string): Promise<Business | null> {
  try {
    const docRef = doc(db, BUSINESSES_COLLECTION, id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as Business;
    }
    return null;
  } catch (error) {
    console.error("Error getting document: ", error);
    throw error;
  }
}

export async function updateBusiness(id: string, businessData: Partial<Business>) {
  try {
    const { id: _, ...data } = businessData;
    await updateDoc(doc(db, BUSINESSES_COLLECTION, id), data);
  } catch (error) {
    console.error("Error updating document: ", error);
    throw error;
  }
}

export async function getBusinesses(): Promise<Business[]> {
  try {
    const q = query(collection(db, BUSINESSES_COLLECTION), orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Business));
  } catch (error) {
    console.error("Error getting documents: ", error);
    throw error;
  }
}

export async function deleteBusiness(id: string) {
  try {
    await deleteDoc(doc(db, BUSINESSES_COLLECTION, id));
  } catch (error) {
    console.error("Error deleting document: ", error);
    throw error;
  }
}

export async function updateBusinessStatus(id: string, status: SponsorshipStatus) {
  try {
    await updateDoc(doc(db, BUSINESSES_COLLECTION, id), {
      status
    });
  } catch (error) {
    console.error("Error updating document: ", error);
    throw error;
  }
}
