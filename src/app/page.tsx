'use client';

import { useEffect } from 'react';
import { useUser } from '@/hooks/use-user';
import { useRouter } from 'next/navigation';
import Dashboard from '@/components/dashboard';
import AppLayout from '@/components/app-layout';
import { Loader2 } from 'lucide-react';
import { useRole } from '@/hooks/use-role';

export default function Home() {
  const { user, isLoading: isUserLoading } = useUser();
  const { role, isLoading: isRoleLoading } = useRole();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
    if (!isRoleLoading && role === 'househelp') {
        router.push('/properties');
    }
  }, [isUserLoading, user, router, isRoleLoading, role]);

  const isLoading = isUserLoading || isRoleLoading || (role !== 'supervisor' && role !== 'unknown') ;

  if (isLoading || !user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  // Only show dashboard for supervisors
  if (role === 'supervisor') {
      return (
        <AppLayout>
          <Dashboard />
        </AppLayout>
      );
  }

  // Render a loader while redirecting or for other roles if necessary
  return (
    <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
    </div>
  )
}
