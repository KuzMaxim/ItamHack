import { ReactNode, useEffect } from 'react';
import { BottomNav } from './BottomNav';
import { Sidebar } from './Sidebar';
import { CoinsWidget } from '@/components/coins/CoinsWidget';
import { useAuth } from '@/contexts/AuthContext';
import { useLocation } from 'react-router-dom';

interface LayoutProps {
  children: ReactNode;
  requireAuth?: boolean;
}

export const Layout = ({ children, requireAuth = false }: LayoutProps) => {
  const { isAuthenticated, isLoading, showAuthModal } = useAuth();
  const location = useLocation();

  useEffect(() => {
    // Показываем модальное окно если требуется авторизация и пользователь не авторизован
    if (requireAuth && !isLoading && !isAuthenticated) {
      showAuthModal();
    }
  }, [requireAuth, isAuthenticated, isLoading, showAuthModal, location.pathname]);

  return (
    <div className="flex min-h-screen bg-background overflow-x-hidden">
      <Sidebar />
      <main className="flex-1 pb-20 md:pb-0 md:ml-[240px] transition-all duration-300 w-full min-w-0 overflow-x-hidden">
        <div className="cyber-grid min-h-screen max-w-full">
          {children}
        </div>
      </main>
      <BottomNav />
      <CoinsWidget />
    </div>
  );
};
