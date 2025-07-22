
'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

const withAuth = <P extends object>(WrappedComponent: React.ComponentType<P>) => {
  const ComponentWithAuth = (props: P) => {
    const { user, loading } = useAuth();
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
      // If loading is finished and there's no user, redirect to login.
      // We also prevent redirecting if we are already on the login page.
      if (!loading && !user && pathname !== '/login') {
        router.push('/login');
      }
    }, [user, loading, router, pathname]);

    // While loading, or if no user (and waiting for redirect), don't render the component.
    // The AppLayout will show the appropriate loading UI.
    if (loading || !user) {
      return null;
    }

    // If user is authenticated, render the component.
    return <WrappedComponent {...props} />;
  };
  ComponentWithAuth.displayName = `WithAuth(${WrappedComponent.displayName || WrappedComponent.name || 'Component'})`;
  return ComponentWithAuth;
};

export default withAuth;
