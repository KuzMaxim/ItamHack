import { motion } from 'framer-motion';
import { Home, Users, UsersRound, User, Bell, Coins, ShoppingCart, Package } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface NavItem {
  icon: React.ElementType;
  label: string;
  href: string;
}

const navItems: NavItem[] = [
  { icon: Home, label: 'Хакатоны', href: '/' },
  { icon: Coins, label: 'Dodep', href: '/casino' },
  { icon: ShoppingCart, label: 'Площадка', href: '/marketplace' },
  { icon: Package, label: 'Крякен', href: '/itamkraken' },
  { icon: User, label: 'Профиль', href: '/profile' },
];

export const BottomNav = () => {
  const location = useLocation();

  return (
    <nav className="bottom-nav md:hidden">
      <div className="flex items-center justify-around px-2 py-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.href || 
            (item.href !== '/' && location.pathname.startsWith(item.href));
          
          return (
            <NavLink
              key={item.href}
              to={item.href}
              className={cn(
                "bottom-nav-item relative flex-1",
                isActive && "active"
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute inset-0 bg-primary/10 rounded-2xl"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              <motion.div
                whileTap={{ scale: 0.9 }}
                className="relative z-10 flex flex-col items-center"
              >
                <item.icon className="h-5 w-5 mb-0.5" />
                <span className="text-[10px]">{item.label}</span>
              </motion.div>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};
