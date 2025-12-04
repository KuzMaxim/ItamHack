import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, Users } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { PageHeader } from '@/components/common/PageHeader';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ParticipantCard } from './ParticipantCard';
import { EmptyState } from '@/components/common/EmptyState';
import { useToast } from '@/hooks/use-toast';
import { useParticipants, useMyTeam, useCreateInvitation } from '@/api/hooks';
import { PageLoader } from '@/components/common/LoadingSpinner';
export const ParticipantsPage = () => {
  const { id: hackathonId } = useParams<{ id: string }>();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  if (!hackathonId) {
    return (
      <Layout>
        <PageHeader title="Участники" subtitle="Выберите хакатон" showBack />
        <div className="px-4 md:px-6 pb-8">
          <EmptyState
            icon={Users}
            title="Хакатон не выбран"
            description="Перейдите в хакатон, чтобы посмотреть участников"
          />
        </div>
      </Layout>
    );
  }

  const { data: participants, isLoading } = useParticipants(hackathonId, {
    search: searchQuery,
    desired_role: selectedRole || undefined,
  });
  const { data: myTeam } = useMyTeam(hackathonId);
  const createInvitation = useCreateInvitation(myTeam?.id || '');

  if (isLoading) {
    return (
      <Layout>
        <PageLoader />
      </Layout>
    );
  }

  const list = participants ?? [];

  const filteredParticipants = list.filter((p) => {
    const matchesSearch =
      p.user?.first_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.user?.last_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.skills.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesRole = !selectedRole || p.desired_role === selectedRole;

    return matchesSearch && matchesRole;
  });

  const handleInvite = (userId: string) => {
    if (!myTeam) {
      toast({
        title: "Нет команды",
        description: "Сначала создайте команду, чтобы приглашать участников",
        variant: "destructive",
      });
      return;
    }

    createInvitation.mutate(
      { user_id: userId },
      {
        onSuccess: () => {
          toast({
            title: "Приглашение отправлено",
            description: "Участник получит уведомление о вашем приглашении",
          });
        },
        onError: () => {
          toast({
            title: "Ошибка отправки приглашения",
            description: "Попробуйте ещё раз позже",
            variant: "destructive",
          });
        },
      }
    );
  };

  const roles = [
    { value: 'frontend', label: 'Frontend' },
    { value: 'backend', label: 'Backend' },
    { value: 'fullstack', label: 'Fullstack' },
    { value: 'ml', label: 'ML' },
    { value: 'designer', label: 'Design' },
    { value: 'pm', label: 'PM' },
  ];

  return (
    <Layout>
      <PageHeader
        title="Участники"
        subtitle={
          list.length > 0 ? `${list.length} участников ищут команду` : 'Участники не найдены'
        }
      />

      <div className="px-4 md:px-6 pb-8 max-w-full overflow-x-hidden">
        {/* Search & Filters */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-3 mb-6"
        >
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Поиск по имени или навыкам..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Role Filters */}
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4">
            <Button
              variant={selectedRole === null ? 'neon' : 'outline'}
              size="sm"
              onClick={() => setSelectedRole(null)}
              className="shrink-0"
            >
              Все
            </Button>
            {roles.map((role) => (
              <Button
                key={role.value}
                variant={selectedRole === role.value ? 'neon' : 'outline'}
                size="sm"
                onClick={() => setSelectedRole(role.value)}
                className="shrink-0"
              >
                {role.label}
              </Button>
            ))}
          </div>
        </motion.div>

        {/* Participants Grid */}
        {filteredParticipants.length > 0 ? (
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {filteredParticipants.map((profile, index) => (
              <ParticipantCard
                key={profile.id}
                profile={profile}
                index={index}
                onInvite={handleInvite}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Users}
            title="Участники не найдены"
            description="Попробуйте изменить параметры поиска"
          />
        )}
      </div>
    </Layout>
  );
};
