import { motion } from 'framer-motion';
import { Calendar, Users, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Hackathon } from '@/api/types';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

interface HackathonCardProps {
  hackathon: Hackathon;
  index: number;
}

export const HackathonCard = ({ hackathon, index }: HackathonCardProps) => {
  const navigate = useNavigate();
  
  const statusVariant = {
    upcoming: 'neon',
    active: 'success',
    completed: 'secondary',
  } as const;

  const statusLabel = {
    upcoming: 'Скоро',
    active: 'Активен',
    completed: 'Завершён',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
    >
      <Card className="glass-card-hover overflow-hidden group">
        {/* Image */}
        {hackathon.image_url && (
          <div className="h-40 overflow-hidden">
            <img
              src={hackathon.image_url}
              alt={hackathon.name}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
          </div>
        )}
        
        <CardContent className="p-5">
          {/* Header */}
          <div className="flex items-start justify-between gap-3 mb-3">
            <h3 className="text-lg font-semibold text-foreground line-clamp-2 group-hover:text-primary transition-colors">
              {hackathon.name}
            </h3>
            <Badge variant={statusVariant[hackathon.status]}>
              {statusLabel[hackathon.status]}
            </Badge>
          </div>

          {/* Description */}
          <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
            {hackathon.description}
          </p>

          {/* Progress Bar */}
          {(() => {
            const now = new Date();
            const start = new Date(hackathon.start_date);
            const end = new Date(hackathon.end_date);
            const total = end.getTime() - start.getTime();
            const elapsed = now.getTime() - start.getTime();
            const progress = Math.max(0, Math.min(100, (elapsed / total) * 100));
            const daysTotal = Math.ceil(total / (1000 * 60 * 60 * 24));
            const daysElapsed = Math.max(0, Math.ceil(elapsed / (1000 * 60 * 60 * 24)));
            
            if (hackathon.status === 'active' && progress > 0 && progress < 100) {
              return (
                <div className="mb-4">
                  <div className="flex justify-between text-xs text-muted-foreground mb-1">
                    <span>{daysElapsed} из {daysTotal} дней</span>
                    <span>{Math.round(progress)}%</span>
                  </div>
                  <div className="w-full bg-secondary rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              );
            }
            return null;
          })()}

          {/* Meta */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-primary" />
              <span>
                {format(new Date(hackathon.start_date), 'd MMM', { locale: ru })} — {format(new Date(hackathon.end_date), 'd MMM', { locale: ru })}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Users className="w-4 h-4 text-primary" />
              <span>{hackathon.min_team_size}–{hackathon.max_team_size} чел.</span>
            </div>
          </div>

          {/* Skills Preview */}
          {hackathon.skills.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-4">
              {hackathon.skills.slice(0, 3).map((skill) => (
                <span
                  key={skill}
                  className="px-2 py-0.5 text-xs rounded-full bg-secondary text-secondary-foreground"
                >
                  {skill}
                </span>
              ))}
              {hackathon.skills.length > 3 && (
                <span className="px-2 py-0.5 text-xs rounded-full bg-muted text-muted-foreground">
                  +{hackathon.skills.length - 3}
                </span>
              )}
            </div>
          )}

          {/* Action */}
          <Button
            variant="outline"
            className="w-full group/btn"
            onClick={() => navigate(`/hackathons/${hackathon.id}`)}
          >
            Перейти
            <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover/btn:translate-x-1" />
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
};
