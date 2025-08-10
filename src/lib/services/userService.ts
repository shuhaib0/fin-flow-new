
'use client';

import { db } from '@/lib/firebase/config';
import type { AppUser, Role } from '@/lib/types';
import { doc, getDoc } from 'firebase/firestore';


export async function getUser(uid: string): Promise<AppUser | null> {
    if (!db) return null;
    const userRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userRef);
    if (userSnap.exists()) {
        return userSnap.data() as AppUser;
    }
    return null;
}

export async function getRole(roleId: string, tenantId: string): Promise<Role | null> {
    if (!db) return null;
    const roleRef = doc(db, 'tenants', tenantId, 'roles', roleId);
    const roleSnap = await getDoc(roleRef);
    if (roleSnap.exists()) {
        return roleSnap.data() as Role;
    }
    return null;
}

export async function getRoleForUser(uid: string, tenantId: string): Promise<Role | null> {
    const user = await getUser(uid);
    if (!user || !user.tenantId || user.tenantId !== tenantId || !user.roleId) {
        return null;
    }
    
    // In a more complex system, roleId might come from a 'memberships' subcollection
    // on the user document or the tenant document.
    const role = await getRole(user.roleId, tenantId);
    return role;
}
