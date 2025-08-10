
'use client';

import { useState, useEffect } from 'react';
import { users as mockUsers, roles as mockRoles } from '@/lib/data';
import type { AppUser, Role } from '@/lib/types';

// MOCK Hook
export function useUsers(tenantId: string) {
    const [users, setUsers] = useState<AppUser[]>([]);
    const [roles, setRoles] = useState<Role[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Simulate fetching data for a specific tenant
        setUsers(mockUsers.filter(u => u.tenantId === tenantId));
        setRoles(mockRoles.filter(r => r.tenantId === tenantId));
        setLoading(false);
    }, [tenantId]);

    const addUser = (userData: Omit<AppUser, 'uid' | 'tenantId' | 'memberships'>) => {
        const newUser: AppUser = {
            ...userData,
            uid: `user-${Date.now()}`,
            tenantId,
            memberships: { [tenantId]: { roleId: userData.roleId, status: 'invited' } },
        };
        setUsers(prev => [...prev, newUser]);
        // In a real app, you would also update mockUsers in data.ts or call an API
        mockUsers.push(newUser);
    };

    const addRole = (roleData: Omit<Role, 'id' | 'tenantId' | 'permissions' | 'isSystemRole'>) => {
        const newRole: Role = {
            ...roleData,
            id: `role-${Date.now()}`,
            tenantId,
            permissions: {}, // Start with empty permissions
            isSystemRole: false,
        };
        setRoles(prev => [...prev, newRole]);
        mockRoles.push(newRole);
    };


    return { users, roles, loading, addUser, addRole };
}
