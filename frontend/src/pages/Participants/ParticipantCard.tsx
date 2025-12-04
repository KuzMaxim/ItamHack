import { motion } from 'framer-motion';
import { UserPlus } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SkillChip } from '@/components/common/SkillChip';
import type { Profile } from '@/api/types';

interface ParticipantCardProps {
  profile: Profile;
  index: number;
  onInvite: (userId: string) => void;
}

export const ParticipantCard = ({ profile, index, onInvite }: ParticipantCardProps) => {
  const roleLabels: Record<string, string> = {
    frontend: 'Frontend',
    backend: 'Backend',
    fullstack: 'Fullstack',
    mobile: 'Mobile',
    ml: 'ML Engineer',
    data: 'Data Scientist',
    designer: 'UI/UX',
    pm: 'PM',
    devops: 'DevOps',
  };

  const experienceLabels: Record<string, string> = {
    beginner: 'Junior',
    intermediate: 'Middle',
    advanced: 'Senior',
    expert: 'Expert',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className="glass-card-hover">
        <CardContent className="p-4">
          {/* Header */}
          <div className="flex items-start gap-3 mb-3">
            {/* Avatar */}
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground font-bold text-lg shrink-0">
              {profile.user?.first_name?.[0] || 'U'}
            </div>
            
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground truncate">
                {profile.user?.first_name} {profile.user?.last_name}
              </h3>
              <div className="flex items-center gap-2 flex-wrap">
                {profile.desired_role && (
                  <Badge variant="neon" className="text-xs">
                    {roleLabels[profile.desired_role] || profile.desired_role}
                  </Badge>
                )}
                {profile.experience_level && (
                  <Badge variant="secondary" className="text-xs">
                    {experienceLabels[profile.experience_level] || profile.experience_level}
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {/* Bio */}
          {profile.bio && (
            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
              {profile.bio}
            </p>
          )}

          {/* Skills */}
          {profile.skills.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-4">
              {profile.skills.slice(0, 4).map((skill) => (
                <SkillChip key={skill} skill={skill} size="sm" />
              ))}
              {profile.skills.length > 4 && (
                <span className="px-2 py-0.5 text-xs rounded-full bg-muted text-muted-foreground">
                  +{profile.skills.length - 4}
                </span>
              )}
            </div>
          )}

          {/* Action */}
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => onInvite(profile.user_id)}
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Пригласить
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
};
