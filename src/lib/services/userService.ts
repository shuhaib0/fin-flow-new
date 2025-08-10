
'use client';

import type { AppUser, Role } from '@/lib/types';
import { users, roles } from '@/lib/data';

// MOCK SERVICE for users and roles

export async function getUser(uid: string): Promise<AppUser | null> {
    const user = users.find(u => u.uid === uid);
    return Promise.resolve(user || null);
}

export async function getRole(roleId: string, tenantId: string): Promise<Role | null> {
    const role = roles.find(r => r.id === roleId && r.tenantId === tenantId);
    return Promise.resolve(role || null);
}

export async function getRoleForUser(uid: string, tenantId: string): Promise<Role | null> {
    const user = await getUser(uid);
    if (!user || user.tenantId !== tenantId) {
        return null;
    }
    const role = await getRole(user.roleId, tenantId);
    return role;
}
