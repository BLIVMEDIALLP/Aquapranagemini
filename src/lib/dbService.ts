import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  onSnapshot,
  orderBy,
  limit,
  Timestamp,
  addDoc
} from 'firebase/firestore';
import { db, auth } from './firebase';
import { OperationType, FirestoreErrorInfo } from '../types';

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const dbService = {
  // Users
  async getUser(userId: string) {
    const path = `users/${userId}`;
    try {
      const docRef = doc(db, 'users', userId);
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  },

  async getPond(pondId: string) {
    const path = `ponds/${pondId}`;
    try {
      const docRef = doc(db, 'ponds', pondId);
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  },

  async createUser(userId: string, data: any) {
    const path = `users/${userId}`;
    try {
      await setDoc(doc(db, 'users', userId), {
        ...data,
        created_at: new Date().toISOString()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  // Ponds
  async createPond(data: any) {
    const path = 'ponds';
    try {
      const docRef = await addDoc(collection(db, 'ponds'), {
        ...data,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  subscribeToPonds(userId: string, callback: (ponds: any[]) => void) {
    const path = 'ponds';
    const q = query(collection(db, 'ponds'), where('user_id', '==', userId), where('is_active', '==', true));
    return onSnapshot(q, (snapshot) => {
      const ponds = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      callback(ponds);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  },

  // Crop Cycles
  async createCycle(data: any) {
    const path = 'crop_cycles';
    try {
      const docRef = await addDoc(collection(db, 'crop_cycles'), {
        ...data,
        status: 'active',
        created_at: new Date().toISOString()
      });
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  subscribeToActiveCycle(pondId: string, callback: (cycle: any | null) => void) {
    const path = 'crop_cycles';
    const q = query(
      collection(db, 'crop_cycles'), 
      where('pond_id', '==', pondId), 
      where('status', '==', 'active'),
      limit(1)
    );
    return onSnapshot(q, (snapshot) => {
      if (snapshot.empty) {
        callback(null);
      } else {
        callback({ id: snapshot.docs[0].id, ...snapshot.docs[0].data() });
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });
  },

  async closeCycle(cycleId: string, data: any) {
    const path = `crop_cycles/${cycleId}`;
    try {
      await updateDoc(doc(db, 'crop_cycles', cycleId), {
        ...data,
        status: 'closed',
        closed_at: new Date().toISOString()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  // Logs
  async createLog(data: any) {
    const path = 'pond_logs';
    try {
      await addDoc(collection(db, 'pond_logs'), {
        ...data,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  subscribeToLogs(cycleId: string, callback: (logs: any[]) => void) {
    const path = 'pond_logs';
    const q = query(
      collection(db, 'pond_logs'), 
      where('cycle_id', '==', cycleId), 
      orderBy('observed_at', 'desc')
    );
    return onSnapshot(q, (snapshot) => {
      const logs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      callback(logs);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  }
};
