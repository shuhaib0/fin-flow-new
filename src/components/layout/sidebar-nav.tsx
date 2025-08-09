'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarFooter } from '@/components/ui/sidebar';
import { Bot, Home, Users, FileText, Receipt, LogOut, Settings, BarChart, Briefcase } from 'lucide-react';
import { auth } from '@/lib/firebase/config';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { useCompany } from '@/context/CompanyContext';
import { Avatar, AvatarImage, AvatarFallback } from '../ui/avatar';

function CompanyLogo() {
  const { companyProfile } = useCompany();

  return (
    <div className="flex items-center gap-2">
      <Avatar className="h-7 w-7">
        {companyProfile.logo && <AvatarImage src={companyProfile.logo} alt={companyProfile.name} />}
        <AvatarFallback className="text-xs">
          {companyProfile.name?.charAt(0).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <span className="text-lg font-semibold">{companyProfile.name}</span>
    </div>
  );
}


export function SidebarNav() {
  const pathname = usePathname();
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      router.push('/login');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const menuItems = [
    { href: '/', label: 'Dashboard', icon: <Home /> },
    { href: '/accounting', label: 'Accounting', icon: <Briefcase /> },
    { href: '/clients', label: 'Clients', icon: <Users /> },
    { href: '/invoices', label: 'Sales', icon: <FileText /> },
    { href: '/transactions', label: 'Journal', icon: <Receipt /> },
    { href: '/reports', label: 'Reports', icon: <BarChart /> },
    { href: '/ai-assistant', label: 'AI Assistant', icon: <Bot /> },
    { href: '/settings', label: 'Settings', icon: <Settings /> },
  ];

  return (
    <>
      <SidebarHeader>
        <CompanyLogo />
      </SidebarHeader>
      <SidebarMenu className="flex-1">
        {menuItems.map((item) => (
          <SidebarMenuItem key={item.href}>
            <SidebarMenuButton
              asChild
              isActive={pathname.startsWith(item.href) && (item.href !== '/' || pathname === '/')}
              tooltip={item.label}
            >
              <Link href={item.href}>
                {item.icon}
                <span>{item.label}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
      <SidebarFooter>
        <SidebarMenu>
            <SidebarMenuItem>
                 <SidebarMenuButton onClick={handleSignOut} tooltip="Sign Out">
                    <LogOut />
                    <span>Sign Out</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </>
  );
}
