
'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase/config';
import { users } from '@/lib/data'; // Using mock data
import type { AppUser } from '@/lib/types';

interface AuthContextType {
  user: FirebaseUser | null;
  appUser: AppUser | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [appUser, setAppUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // This is a mock authentication flow
    setTimeout(() => {
        // Mock a logged-in user state. In a real app, onAuthStateChanged would handle this.
        setUser({ uid: 'dev-user-1' } as FirebaseUser);
        setAppUser(users[0]);
        setLoading(false);
    }, 500);

    // Keep the onAuthStateChanged logic for when you want to switch to real auth
    // if (!auth || !db) {
    //     setLoading(false);
    //     return;
    // }
    // const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
    //     if (firebaseUser) {
    //         setUser(firebaseUser);
    //         const userDocRef = doc(db, 'users', firebaseUser.uid);
    //         const userDoc = await getDoc(userDocRef);
    //         if (userDoc.exists()) {
    //             setAppUser(userDoc.data() as AppUser);
    //         }
    //     } else {
    //         setUser(null);
    //         setAppUser(null);
    //     }
    //     setLoading(false);
    // });
    // return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, appUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
