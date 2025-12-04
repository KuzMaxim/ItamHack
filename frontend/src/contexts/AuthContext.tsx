import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useTelegram } from '@/hooks/useTelegram';
import { setAuthToken, setRefreshToken, getRefreshToken, getAuthToken, queryClient } from '@/api/client';
import { useCurrentUser } from '@/api/hooks';
import { AuthModal } from '@/components/auth/AuthModal';
import type { User } from '@/api/types';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isTelegramWebApp: boolean;
  login: (user: User, accessToken: string, refreshToken: string) => void;
  logout: () => void;
  showAuthModal: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const { isReady, isTelegramWebApp } = useTelegram();
  
  // Загружаем пользователя из API если есть токен
  const { data: currentUser, isLoading: isLoadingUser, refetch: refetchUser } = useCurrentUser();
  
  useEffect(() => {
    if (!isReady) return;

    const initialize = async () => {
      try {
        // Проверяем сохраненного пользователя
        const savedUser = localStorage.getItem('user');
        const token = getAuthToken();
        
        console.log('[Auth] Initializing:', { hasToken: !!token, hasUser: !!savedUser });
        
        if (savedUser && token) {
          try {
            const parsedUser = JSON.parse(savedUser);
            setUser(parsedUser);
            // Пробуем обновить данные пользователя из API
            // НЕ вызываем refetchUser сразу, чтобы не делать запрос без токена
            console.log('[Auth] User loaded from localStorage, will fetch from API');
          } catch (e) {
            console.error('[Auth] Failed to parse saved user:', e);
            localStorage.removeItem('user');
          }
        } else if (!token) {
          // Нет токена - очищаем все
          console.log('[Auth] No token found, clearing user');
          setUser(null);
          localStorage.removeItem('user');
        }
      } catch (error) {
        console.error('[Auth] Initialization failed:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initialize();
  }, [isReady]);

  // Обновляем пользователя когда загружается из API
  useEffect(() => {
    if (currentUser && !isLoadingUser) {
      console.log('[Auth] User loaded from API:', currentUser);
      setUser(currentUser);
      localStorage.setItem('user', JSON.stringify(currentUser));
    } else if (!isLoadingUser && !currentUser && getAuthToken()) {
      // Если токен есть, но пользователь не загрузился - возможно токен невалидный
      console.log('[Auth] Token exists but user not loaded, token might be invalid');
      // НЕ очищаем токены автоматически - пусть пользователь попробует обновить страницу
    }
  }, [currentUser, isLoadingUser]);

  const login = (userData: User, accessToken: string, refreshToken: string) => {
    console.log('[Auth] Login called with tokens:', { 
      accessToken: accessToken?.substring(0, 20) + '...', 
      refreshToken: refreshToken?.substring(0, 20) + '...',
      user: userData 
    });
    
    // Сохраняем токены ПЕРВЫМИ
    setAuthToken(accessToken);
    setRefreshToken(refreshToken);
    localStorage.setItem('user', JSON.stringify(userData));
    
    // Устанавливаем пользователя
    setUser(userData);
    setShowModal(false);
    
    // Инвалидируем запрос пользователя чтобы обновить данные
    queryClient.invalidateQueries({ queryKey: ['me'] });
    
    // Перезагружаем данные пользователя после небольшой задержки
    setTimeout(() => {
      console.log('[Auth] Refetching user after login');
      refetchUser();
    }, 300);
  };

  const logout = () => {
    setAuthToken(null);
    setRefreshToken(null);
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('auth_token');
    localStorage.removeItem('refresh_token');
    setShowModal(false);
    // Очищаем кэш запросов
    queryClient.clear();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: (() => {
          const token = getAuthToken();
          const refresh = getRefreshToken();
          const hasUser = !!user;
          const hasTokens = !!(token || refresh);
          return hasUser && hasTokens;
        })(),
        isLoading: isLoading || isLoadingUser,
        isTelegramWebApp,
        login,
        logout,
        showAuthModal: () => setShowModal(true),
      }}
    >
      {children}
      {showModal && (
        <AuthModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          onSuccess={login}
        />
      )}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
