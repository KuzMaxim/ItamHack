import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Check, UserPlus, Users, Trophy, Info } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/common/EmptyState';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import { useNotifications, useMarkNotificationRead } from '@/api/hooks';
import { PageLoader } from '@/components/common/LoadingSpinner';

const iconMap = {
  invitation: UserPlus,
  join_request: Users,
  hackathon_update: Trophy,
  team_update: Users,
  system: Info,
};

const colorMap = {
  invitation: 'text-primary',
  join_request: 'text-accent',
  hackathon_update: 'text-amber-400',
  team_update: 'text-emerald-400',
  system: 'text-muted-foreground',
};

export const NotificationsPage = () => {
  const { data: notifications, isLoading } = useNotifications();
  const markAsReadMutation = useMarkNotificationRead();

  if (isLoading) {
    return (
      <Layout>
        <PageLoader />
      </Layout>
    );
  }

  if (!notifications) {
    return (
      <Layout>
        <PageHeader title="Уведомления" subtitle="Не удалось загрузить уведомления" />
        <div className="px-4 md:px-6 pb-8">
          <EmptyState
            icon={Bell}
            title="Ошибка загрузки"
            description="Попробуйте обновить страницу позже"
          />
        </div>
      </Layout>
    );
  }

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = (id: string) => {
    markAsReadMutation.mutate(id);
  };

  const markAllAsRead = () => {
    notifications
      .filter((n) => !n.read)
      .forEach((n) => markAsReadMutation.mutate(n.id));
  };

  return (
    <Layout>
      <PageHeader
        title="Уведомления"
        subtitle={unreadCount > 0 ? `${unreadCount} непрочитанных` : 'Все прочитано'}
        actions={
          unreadCount > 0 && (
            <Button variant="ghost" size="sm" onClick={markAllAsRead}>
              <Check className="w-4 h-4 mr-2" />
              Прочитать все
            </Button>
          )
        }
      />

      <div className="px-4 md:px-6 pb-8">
        {notifications.length > 0 ? (
          <div className="space-y-3">
            <AnimatePresence>
              {notifications.map((notification, index) => {
                const Icon = iconMap[notification.type] || Info;
                const iconColor = colorMap[notification.type] || 'text-muted-foreground';

                return (
                  <motion.div
                    key={notification.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card
                      className={`cursor-pointer transition-all ${
                        !notification.read ? 'glass-card neon-border' : 'glass-card opacity-70'
                      }`}
                      onClick={() => markAsRead(notification.id)}
                    >
                      <CardContent className="p-4">
                        <div className="flex gap-3">
                          <div className={`w-10 h-10 rounded-xl bg-card flex items-center justify-center shrink-0 ${
                            !notification.read ? 'shadow-neon-sm' : ''
                          }`}>
                            <Icon className={`w-5 h-5 ${iconColor}`} />
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className={`font-medium ${!notification.read ? 'text-foreground' : 'text-muted-foreground'}`}>
                                {notification.title}
                              </h3>
                              {!notification.read && (
                                <div className="w-2 h-2 rounded-full bg-primary shrink-0 mt-2" />
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground line-clamp-2 mt-0.5">
                              {notification.message}
                            </p>
                            <p className="text-xs text-muted-foreground/70 mt-2">
                              {formatDistanceToNow(new Date(notification.created_at), {
                                addSuffix: true,
                                locale: ru,
                              })}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        ) : (
          <EmptyState
            icon={Bell}
            title="Нет уведомлений"
            description="Здесь будут появляться уведомления о приглашениях, заявках и обновлениях"
          />
        )}
      </div>
    </Layout>
  );
};
