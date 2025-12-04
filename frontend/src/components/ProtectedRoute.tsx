import { useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { isAuthenticated, isLoading, showAuthModal } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      showAuthModal();
    }
  }, [isAuthenticated, isLoading, showAuthModal]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Модальное окно показывается через AuthContext
  }

  return <>{children}</>;
};

