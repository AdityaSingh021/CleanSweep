'use client';

import { createContext, useContext, useState, ReactNode, useMemo, useEffect } from 'react';
import { useUser } from '@/hooks/use-user';

export type Role = 'househelp' | 'supervisor' | 'unknown';

type RoleContextType = {
  role: Role;
  isLoading: boolean;
};

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export const RoleProvider = ({ children }: { children: ReactNode }) => {
  const { user, isLoading: isUserLoading } = useUser();
  const [role, setRole] = useState<Role>('unknown');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isUserLoading) {
      setIsLoading(false);
      setRole(user?.role || 'unknown');
    }
  }, [user, isUserLoading]);

  const value = useMemo(() => ({ role, isLoading }), [role, isLoading]);

  if (isLoading) {
      return (
          <div className="flex h-screen items-center justify-center">
              {/* You might want a spinner here */}
          </div>
      )
  }

  return (
    <RoleContext.Provider value={value}>
      {children}
    </RoleContext.Provider>
  );
};

export const useRole = () => {
  const context = useContext(RoleContext);
  if (context === undefined) {
    throw new Error('useRole must be used within a RoleProvider');
  }
  return context;
};
