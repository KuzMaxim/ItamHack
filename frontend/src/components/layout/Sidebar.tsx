import { motion } from 'framer-motion';
import { Home, Users, UsersRound, User, Bell, Settings, Terminal, ChevronLeft, ChevronRight, LogOut, Coins, ShoppingCart, Video, Package } from 'lucide-react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

interface NavItem {
  icon: React.ElementType;
  label: string;
  href: string;
}

const navItems: NavItem[] = [
  { icon: Home, label: 'Хакатоны', href: '/' },
  { icon: Users, label: 'Участники', href: '/participants' },
  { icon: UsersRound, label: 'Команды', href: '/teams' },
  { icon: User, label: 'Профиль', href: '/profile' },
  { icon: Coins, label: 'Itam.Dodep', href: '/casino' },
  { icon: ShoppingCart, label: 'Площадка', href: '/marketplace' },
  { icon: Video, label: 'ItamHub', href: '/itamhub' },
  { icon: Package, label: 'ItamКрякен', href: '/itamkraken' },
  { icon: Bell, label: 'Уведомления', href: '/notifications' },
  { icon: Settings, label: 'Настройки', href: '/settings' },
];

export const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, isAuthenticated, logout, showAuthModal } = useAuth();

  return (
    <motion.aside
      initial={{ width: 240 }}
      animate={{ width: collapsed ? 72 : 240 }}
      className="hidden md:flex flex-col h-screen bg-sidebar border-r border-sidebar-border fixed top-0 left-0 z-50 transition-all duration-300"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 p-4 border-b border-sidebar-border">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent shadow-neon-sm">
          <Terminal className="w-5 h-5 text-primary-foreground" />
        </div>
        {!collapsed && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="font-bold text-lg text-foreground"
          >
            HackTeam
          </motion.span>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto custom-scrollbar">
        {navItems.map((item) => {
          const isActive = location.pathname === item.href || 
            (item.href !== '/' && location.pathname.startsWith(item.href));
          
          return (
            <NavLink
              key={item.href}
              to={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200",
                "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                isActive && "bg-primary/20 text-primary shadow-neon-sm"
              )}
            >
              <item.icon className={cn("w-5 h-5 flex-shrink-0", isActive && "drop-shadow-[0_0_8px_hsl(var(--primary))]")} />
              {!collapsed && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="font-medium"
                >
                  {item.label}
                </motion.span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User & Logout */}
      <div className="p-3 border-t border-sidebar-border space-y-2">
        {isAuthenticated && user ? (
          <NavLink
            to="/profile"
            className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-xl bg-sidebar-accent/50 hover:bg-sidebar-accent transition-colors",
              collapsed && "justify-center"
            )}
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground font-bold text-sm shrink-0">
              {user.first_name?.[0] || user.username?.[0] || 'U'}
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {user.first_name}
                </p>
                {user.username && (
                  <p className="text-xs text-muted-foreground truncate">
                    @{user.username}
                  </p>
                )}
              </div>
            )}
          </NavLink>
        ) : (
          <Button
            variant="outline"
            size="sm"
            onClick={showAuthModal}
            className={cn("w-full", collapsed && "w-auto px-2")}
          >
            <User className="w-4 h-4" />
            {!collapsed && <span className="ml-2">Войти</span>}
          </Button>
        )}
        
        <div className="flex gap-2">
          {isAuthenticated && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                logout();
                navigate('/');
                toast({
                  title: "Выход выполнен",
                  description: "Вы успешно вышли из аккаунта",
                });
              }}
              className={cn("flex-1", collapsed && "flex-none")}
              title="Выйти"
            >
              <LogOut className="w-4 h-4" />
              {!collapsed && <span className="ml-2">Выйти</span>}
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCollapsed(!collapsed)}
            className={collapsed ? "w-full justify-center" : ""}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </Button>
        </div>
      </div>
    </motion.aside>
  );
};
