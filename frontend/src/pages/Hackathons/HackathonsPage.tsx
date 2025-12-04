import { motion } from 'framer-motion';
import { Search, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Layout } from '@/components/layout/Layout';
import { PageHeader } from '@/components/common/PageHeader';
import { Input } from '@/components/ui/input';
import { HackathonCard } from './HackathonCard';
import { PageLoader } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { useHackathons } from '@/api/hooks';

export const HackathonsPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const { data, isLoading } = useHackathons();

  const hackathons = data ?? [];

  // Filter hackathons by search query
  const filteredHackathons = hackathons.filter(
    (h) =>
      h.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      h.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) {
    return (
      <Layout>
        <PageLoader />
      </Layout>
    );
  }

  return (
    <Layout>
      <PageHeader
        title="Хакатоны"
        subtitle="Найди свой следующий challenge"
      />

      <div className="px-4 md:px-6">
        {/* Search */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative mb-6"
        >
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Поиск хакатонов..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </motion.div>

        {/* Hackathons Grid */}
        {filteredHackathons.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredHackathons.map((hackathon, index) => (
              <HackathonCard key={hackathon.id} hackathon={hackathon} index={index} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Sparkles}
            title="Хакатоны не найдены"
            description="Попробуйте изменить параметры поиска"
          />
        )}
      </div>
    </Layout>
  );
};
