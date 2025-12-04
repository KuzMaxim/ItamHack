import { motion } from 'framer-motion';
import { Calendar, Users, MapPin, Clock, FileText, Search, UsersRound, UserCircle } from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SkillChip } from '@/components/common/SkillChip';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { useHackathon } from '@/api/hooks';
import { PageLoader } from '@/components/common/LoadingSpinner';

const actionButtons = [
  { icon: UserCircle, label: 'Моя анкета', path: 'profile', color: 'primary' },
  { icon: Search, label: 'Поиск участников', path: 'participants', color: 'accent' },
  { icon: UsersRound, label: 'Команды', path: 'teams', color: 'primary' },
  { icon: Users, label: 'Моя команда', path: 'my-team', color: 'accent' },
];

export const HackathonDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: hackathon, isLoading } = useHackathon(id || '');

  if (isLoading) {
    return (
      <Layout>
        <PageLoader />
      </Layout>
    );
  }

  if (!hackathon) {
    return (
      <Layout>
        <PageHeader title="Хакатон не найден" showBack />
      </Layout>
    );
  }

  const statusVariant = {
    upcoming: 'neon',
    active: 'success',
    completed: 'secondary',
  } as const;

  const statusLabel = {
    upcoming: 'Скоро начнётся',
    active: 'Идёт сейчас',
    completed: 'Завершён',
  };

  return (
    <Layout>
      <PageHeader title={hackathon.name} showBack />

      <div className="px-4 md:px-6 pb-8">
        {/* Hero Image */}
        {hackathon.image_url && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative h-48 md:h-64 rounded-2xl overflow-hidden mb-6"
          >
            <img
              src={hackathon.image_url}
              alt={hackathon.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
            <div className="absolute bottom-4 left-4">
              <Badge variant={statusVariant[hackathon.status]} className="text-sm">
                {statusLabel[hackathon.status]}
              </Badge>
            </div>
          </motion.div>
        )}

        {/* Info Cards */}
        <div className="grid gap-4 md:grid-cols-2 mb-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-muted-foreground">Даты проведения</p>
                    <p className="font-medium">
                      {format(new Date(hackathon.start_date), 'd MMMM', { locale: ru })} — {format(new Date(hackathon.end_date), 'd MMMM yyyy', { locale: ru })}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center">
                    <Users className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <p className="text-muted-foreground">Размер команды</p>
                    <p className="font-medium">{hackathon.min_team_size}–{hackathon.max_team_size} участников</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-10 h-10 rounded-xl bg-destructive/20 flex items-center justify-center">
                    <Clock className="w-5 h-5 text-destructive" />
                  </div>
                  <div>
                    <p className="text-muted-foreground">Регистрация до</p>
                    <p className="font-medium">
                      {format(new Date(hackathon.registration_deadline), 'd MMMM yyyy', { locale: ru })}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Description */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <FileText className="w-5 h-5 text-primary" />
                Описание
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">
                {hackathon.description}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Skills */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg">Востребованные навыки</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {hackathon.skills.map((skill) => (
                  <SkillChip key={skill} skill={skill} variant="primary" />
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="grid gap-3 sm:grid-cols-2"
        >
          {actionButtons.map((action, index) => (
            <motion.div
              key={action.path}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.7 + index * 0.1 }}
            >
              <Button
                variant={index % 2 === 0 ? 'neon' : 'outline'}
                size="lg"
                className="w-full justify-start"
                onClick={() => navigate(`/hackathons/${id}/${action.path}`)}
              >
                <action.icon className="w-5 h-5 mr-3" />
                {action.label}
              </Button>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </Layout>
  );
};
