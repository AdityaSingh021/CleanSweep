'use client';

import {
  Sidebar,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';
import { LayoutDashboard, ClipboardCheck, Search, Upload, Users } from 'lucide-react';
import Header from './header';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useRole } from '@/hooks/use-role';
import { Loader2 } from 'lucide-react';

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard, roles: ['supervisor'] },
  { href: '/properties', label: 'Upload For Inspection', icon: Upload, roles: ['househelp', 'supervisor'] },
  { href: '/supervisor', label: 'Verify Inspection', icon: ClipboardCheck, roles: ['supervisor'] },
  { href: '/inspections', label: 'Inspections', icon: Search, roles: ['supervisor'] },
  { href: '/team', label: 'Team', icon: Users, roles: ['supervisor'] },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { role, isLoading } = useRole();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  const visibleNavItems = navItems.filter(item => item.roles.includes(role));

  return (
    <div className="flex h-screen bg-background">
        <Sidebar>
            <SidebarContent>
                <SidebarMenu className="px-3 py-2">
                    {visibleNavItems.map((item) => (
                        <SidebarMenuItem key={item.href}>
                        <SidebarMenuButton asChild isActive={pathname.startsWith(item.href) && (item.href !== '/' || pathname === '/')} tooltip={{ children: item.label }}>
                            <Link href={item.href}>
                                <item.icon />
                                <span>{item.label}</span>
                            </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    ))}
                </SidebarMenu>
            </SidebarContent>
        </Sidebar>
        <div className="flex flex-col flex-1 h-screen overflow-y-auto">
            <Header />
            <main className="flex-1">{children}</main>
        </div>
    </div>
  );
}
