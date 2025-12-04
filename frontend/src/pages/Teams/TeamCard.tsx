import { motion } from 'framer-motion';
import { Users, ArrowRight, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SkillChip } from '@/components/common/SkillChip';
import type { Team } from '@/api/types';

interface TeamCardProps {
  team: Team;
  index: number;
}

export const TeamCard = ({ team, index }: TeamCardProps) => {
  const navigate = useNavigate();
  
  const statusVariant = {
    forming: 'neon',
    full: 'success',
    active: 'success',
    completed: 'secondary',
  } as const;

  const statusLabel = {
    forming: 'Набор открыт',
    full: 'Команда собрана',
    active: 'Работает',
    completed: 'Завершили',
  };

  const memberCount = team.members?.length || 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className="glass-card-hover">
        <CardContent className="p-5">
          {/* Header */}
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center border border-primary/30">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">{team.name}</h3>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>{memberCount}/{team.max_members} участников</span>
                </div>
              </div>
            </div>
            <Badge variant={statusVariant[team.status]}>
              {statusLabel[team.status]}
            </Badge>
          </div>

          {/* Description */}
          {team.description && (
            <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
              {team.description}
            </p>
          )}

          {/* Required Skills */}
          {team.required_skills.length > 0 && (
            <div className="mb-4">
              <p className="text-xs text-muted-foreground mb-2">Ищем:</p>
              <div className="flex flex-wrap gap-1.5">
                {team.required_skills.slice(0, 4).map((skill) => (
                  <SkillChip key={skill} skill={skill} size="sm" variant="accent" />
                ))}
                {team.required_skills.length > 4 && (
                  <span className="px-2 py-0.5 text-xs rounded-full bg-muted text-muted-foreground">
                    +{team.required_skills.length - 4}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Members Preview */}
          {team.members && team.members.length > 0 && (
            <div className="flex items-center gap-2 mb-4">
              <div className="flex -space-x-2">
                {team.members.slice(0, 4).map((member, i) => (
                  <div
                    key={member.id}
                    className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-xs text-primary-foreground font-medium border-2 border-card"
                    style={{ zIndex: team.members!.length - i }}
                  >
                    {member.user?.first_name?.[0] || 'U'}
                  </div>
                ))}
                {team.members.length > 4 && (
                  <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs text-muted-foreground font-medium border-2 border-card">
                    +{team.members.length - 4}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Action */}
          <Button
            variant="outline"
            size="sm"
            className="w-full group"
            onClick={() => navigate(`/teams/${team.id}`)}
          >
            Подробнее
            <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
};
