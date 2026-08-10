import { collection, addDoc, getDocs, query, orderBy, serverTimestamp, deleteDoc, doc, updateDoc, getDoc, where } from 'firebase/firestore';
import { db } from './firebase';
import { Business, SponsorshipStatus, Event } from '../types';

const BUSINESSES_COLLECTION = 'businesses';
const EVENTS_COLLECTION = 'events';

export async function addEvent(name: string) {
  try {
    const docRef = await addDoc(collection(db, EVENTS_COLLECTION), {
      name,
      createdAt: serverTimestamp()
    });
    return docRef.id;
  } catch (error) {
    console.error("Error adding event: ", error);
    throw error;
  }
}

export async function getEvents(): Promise<Event[]> {
  try {
    const q = query(collection(db, EVENTS_COLLECTION), orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => {
      const data = doc.data() as Record<string, unknown>;
      return {
        id: doc.id,
        ...data
      } as Event;
    });
  } catch (error) {
    console.error("Error getting events: ", error);
    throw error;
  }
}

export async function deleteEvent(id: string) {
  try {
    await deleteDoc(doc(db, EVENTS_COLLECTION, id));
    // Also delete businesses associated with this event
    const q = query(collection(db, BUSINESSES_COLLECTION), where('eventId', '==', id));
    const querySnapshot = await getDocs(q);
    const deletePromises = querySnapshot.docs.map(d => deleteDoc(doc(db, BUSINESSES_COLLECTION, d.id)));
    await Promise.all(deletePromises);
  } catch (error) {
    console.error("Error deleting event: ", error);
    throw error;
  }
}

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
      const data = docSnap.data() as Record<string, unknown>;
      return { id: docSnap.id, ...data } as Business;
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

export async function getBusinesses(eventId?: string): Promise<Business[]> {
  try {
    let q;
    if (eventId) {
      q = query(collection(db, BUSINESSES_COLLECTION), where('eventId', '==', eventId));
    } else {
      q = query(collection(db, BUSINESSES_COLLECTION), orderBy('createdAt', 'desc'));
    }
    const querySnapshot = await getDocs(q);
    const businesses = querySnapshot.docs.map(doc => {
      const data = doc.data() as Record<string, unknown>;
      return {
        id: doc.id,
        ...data
      } as Business;
    });
    
    if (eventId) {
      businesses.sort((a, b) => {
        const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
        const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
        return timeB - timeA;
      });
    }
    
    return businesses;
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
