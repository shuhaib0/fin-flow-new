
'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/lib/firebase/config';
import * as userService from '@/lib/services/userService';
import type { AppUser, Role } from '@/lib/types';

interface AuthContextType {
  user: FirebaseUser | null;
  appUser: AppUser | null;
  userRole: Role | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [appUser, setAppUser] = useState<AppUser | null>(null);
  const [userRole, setUserRole] = useState<Role | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth) {
        setLoading(false);
        return;
    }
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUser(user);
        const fetchedAppUser = await userService.getUser(user.uid);
        if (fetchedAppUser) {
            setAppUser(fetchedAppUser);
            if (fetchedAppUser.tenantId) {
                const role = await userService.getRoleForUser(fetchedAppUser.uid, fetchedAppUser.tenantId);
                setUserRole(role);
            }
        }
      } else {
        setUser(null);
        setAppUser(null);
        setUserRole(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, appUser, userRole, loading }}>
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
