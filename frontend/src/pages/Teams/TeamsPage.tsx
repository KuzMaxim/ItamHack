import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Plus, UsersRound } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { PageHeader } from '@/components/common/PageHeader';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { TeamCard } from './TeamCard';
import { EmptyState } from '@/components/common/EmptyState';
import { useTeams } from '@/api/hooks';
import { PageLoader } from '@/components/common/LoadingSpinner';

export const TeamsPage = () => {
  const navigate = useNavigate();
  const { id: hackathonId } = useParams<{ id: string }>();
  const [searchQuery, setSearchQuery] = useState('');
  const [showOpenOnly, setShowOpenOnly] = useState(false);

  if (!hackathonId) {
    return (
      <Layout>
        <PageHeader title="Команды" subtitle="Выберите хакатон" showBack />
        <div className="px-4 md:px-6 pb-8">
          <EmptyState
            icon={UsersRound}
            title="Хакатон не выбран"
            description="Перейдите в хакатон, чтобы посмотреть команды"
          />
        </div>
      </Layout>
    );
  }

  const { data: teams, isLoading } = useTeams(hackathonId);

  if (isLoading) {
    return (
      <Layout>
        <PageLoader />
      </Layout>
    );
  }

  const allTeams = teams ?? [];

  const filteredTeams = allTeams.filter((team) => {
    const matchesSearch =
      team.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (team.description || '').toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = !showOpenOnly; // backend пока не отдаёт флаг набора

    return matchesSearch && matchesStatus;
  });

  return (
    <Layout>
      <PageHeader
        title="Команды"
        subtitle={
          allTeams.length > 0 ? `${allTeams.length} команд зарегистрировано` : 'Команды не найдены'
        }
        actions={
          <Button variant="neon" onClick={() => navigate(`/hackathons/${hackathonId}/teams/create`)}>
            <Plus className="w-4 h-4 mr-2" />
            Создать
          </Button>
        }
      />

      <div className="px-4 md:px-6 pb-8">
        {/* Search & Filters */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-3 mb-6"
        >
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Поиск команд..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="flex gap-2">
            <Button
              variant={!showOpenOnly ? 'neon' : 'outline'}
              size="sm"
              onClick={() => setShowOpenOnly(false)}
            >
              Все команды
            </Button>
            <Button
              variant={showOpenOnly ? 'neon' : 'outline'}
              size="sm"
              onClick={() => setShowOpenOnly(true)}
            >
              Открыт набор
            </Button>
          </div>
        </motion.div>

        {/* Teams Grid */}
        {filteredTeams.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTeams.map((team, index) => (
              <TeamCard key={team.id} team={team} index={index} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={UsersRound}
            title="Команды не найдены"
            description="Создайте свою команду или измените параметры поиска"
            action={{
              label: 'Создать команду',
              onClick: () => navigate('/teams/create'),
            }}
          />
        )}
      </div>
    </Layout>
  );
};
