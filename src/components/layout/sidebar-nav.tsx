

'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarFooter, SidebarMenuSub, SidebarMenuSubItem, SidebarMenuSubButton, useSidebar } from '@/components/ui/sidebar';
import { Bot, Home, Users, FileText, Receipt, LogOut, Settings, BarChart, Briefcase, ChevronDown, Target, Clock } from 'lucide-react';
import { auth } from '@/lib/firebase/config';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { useCompany } from '@/context/CompanyContext';
import { Avatar, AvatarImage, AvatarFallback } from '../ui/avatar';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../ui/collapsible';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';
import { FileSignature } from 'lucide-react';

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

interface MenuItem {
    href: string;
    label: string;
    icon: React.ReactNode;
    children?: MenuItem[];
}

export function SidebarNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { state: sidebarState } = useSidebar();

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      router.push('/login');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const menuItems: MenuItem[] = [
    { href: '/', label: 'Dashboard', icon: <Home /> },
    { 
      href: '/accounting', 
      label: 'Accounting', 
      icon: <Briefcase />,
      children: [
        { href: '/accounting', label: 'Overview', icon: <Home /> },
        { href: '/accounting/ar', label: 'AR Aging', icon: <Clock /> },
        { href: '/transactions', label: 'Journal', icon: <Receipt /> },
        { href: '/bills', label: 'Bills', icon: <Receipt /> },
      ] 
    },
    { 
      href: '/invoices', 
      label: 'Sales', 
      icon: <FileText />,
      children: [
        { href: '/invoices?view=invoices', label: 'Invoices', icon: <FileText /> },
        { href: '/quotations', label: 'Quotations', icon: <Target /> },
        { href: '/proposals', label: 'Proposals', icon: <FileSignature /> },
      ]
    },
    { href: '/clients', label: 'Clients', icon: <Users /> },
    { href: '/reports', label: 'Reports', icon: <BarChart /> },
    { href: '/ai-assistant', label: 'AI Assistant', icon: <Bot /> },
    { href: '/settings', label: 'Settings', icon: <Settings /> },
  ];
  
  const isSubItemActive = (item: MenuItem) => {
    if (item.children) {
        // A sub-item is active if the current path starts with the child's href,
        // but we need to handle the special case for invoices with query params.
        return item.children.some(child => {
            if (child.href.includes('?')) {
                const [path, query] = child.href.split('?');
                const searchParams = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
                const queryParams = new URLSearchParams(query);
                return pathname === path && searchParams.get('view') === queryParams.get('view');
            }
            // Handle exact match for parent route
            if(child.href === item.href) {
                return pathname === child.href;
            }
            return pathname.startsWith(child.href) && pathname !== item.href;
        });
    }
    return false;
  }
  
  const getTopLevelHref = (item: MenuItem) => {
    // For parent items, link to its own href
    return item.href;
  }

  const isLinkActive = (item: MenuItem) => {
      if (item.children) {
          // If it's a parent item, it's active if the current path is its own href
          // AND no sub-item is currently active (to avoid highlighting the parent when a child is active)
          // Exception: Accounting Overview IS the parent href, so it should be active.
          const isChildActive = item.children.some(child => pathname.startsWith(child.href) && child.href !== item.href);
          
          return pathname.startsWith(item.href) && !isChildActive;
      }
      return pathname === item.href;
  }


  return (
    <>
      <SidebarHeader>
        <CompanyLogo />
      </SidebarHeader>
      <SidebarMenu className="flex-1">
        {menuItems.map((item) => (
          item.children ? (
             <Collapsible key={item.label} asChild defaultOpen={isSubItemActive(item) || pathname.startsWith(item.href)}>
                <SidebarMenuItem>
                    <div className="relative">
                       <SidebarMenuButton
                            asChild
                            isActive={isLinkActive(item)}
                            tooltip={item.label}
                            className="w-full justify-between pr-2"
                        >
                             <Link href={getTopLevelHref(item)}>
                                <div className="flex items-center gap-2">
                                    {item.icon}
                                    <span>{item.label}</span>
                                </div>
                             </Link>
                        </SidebarMenuButton>
                         <CollapsibleTrigger asChild>
                            <Button variant="ghost" size="icon" className="absolute right-1 top-[5px] h-6 w-6 shrink-0">
                                <ChevronDown className="h-4 w-4 transition-transform duration-200 group-data-[state=open]:-rotate-180" />
                            </Button>
                        </CollapsibleTrigger>
                    </div>
                    <CollapsibleContent>
                        <SidebarMenuSub>
                            {item.children.map(child => (
                                <SidebarMenuSubItem key={child.href}>
                                    <SidebarMenuSubButton asChild isActive={
                                        child.href.includes('?') 
                                        ? pathname === child.href.split('?')[0] && new URLSearchParams(window.location.search).get('view') === new URLSearchParams(child.href.split('?')[1]).get('view')
                                        : pathname === child.href
                                    }>
                                        <Link href={child.href}>
                                            {child.icon}
                                            <span>{child.label}</span>
                                        </Link>
                                    </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                            ))}
                        </SidebarMenuSub>
                    </CollapsibleContent>
                </SidebarMenuItem>
             </Collapsible>
          ) : (
            <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                asChild
                isActive={pathname === item.href}
                tooltip={item.label}
                >
                <Link href={item.href}>
                    {item.icon}
                    <span>{item.label}</span>
                </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
          )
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
