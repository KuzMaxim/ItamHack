import { useState } from 'react';
import { motion } from 'framer-motion';
import { Rocket, Users, FileText, Sparkles, Plus } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SkillChip } from '@/components/common/SkillChip';
import { useToast } from '@/hooks/use-toast';
import { useCreateTeam } from '@/api/hooks';

const availableSkills = [
  'JavaScript', 'TypeScript', 'React', 'Vue', 'Node.js',
  'Python', 'Machine Learning', 'Data Science', 'TensorFlow',
  'Go', 'Rust', 'PostgreSQL', 'MongoDB', 'Docker',
  'UI/UX Design', 'Figma', 'Product Management'
];

export const CreateTeamPage = () => {
  const navigate = useNavigate();
  const { id: hackathonId } = useParams<{ id: string }>();
  const { toast } = useToast();
  const createTeam = useCreateTeam(hackathonId || '');
  const [isCreating, setIsCreating] = useState(false);
  
  const [team, setTeam] = useState({
    name: '',
    description: '',
    required_skills: [] as string[],
    max_members: 4,
  });

  const [skillSearch, setSkillSearch] = useState('');

  const filteredSkills = availableSkills.filter(
    skill => 
      skill.toLowerCase().includes(skillSearch.toLowerCase()) &&
      !team.required_skills.includes(skill)
  );

  const addSkill = (skill: string) => {
    if (!team.required_skills.includes(skill)) {
      setTeam({ ...team, required_skills: [...team.required_skills, skill] });
    }
    setSkillSearch('');
  };

  const removeSkill = (skill: string) => {
    setTeam({ ...team, required_skills: team.required_skills.filter(s => s !== skill) });
  };

  const handleCreate = async () => {
    if (!team.name.trim()) {
      toast({
        title: "Ошибка",
        description: "Введите название команды",
        variant: "destructive",
      });
      return;
    }

    if (!hackathonId) {
      toast({
        title: "Хакатон не выбран",
        description: "Создавать команду можно только внутри конкретного хакатона",
        variant: "destructive",
      });
      return;
    }

    setIsCreating(true);
    createTeam.mutate(
      {
        name: team.name,
        description: team.description,
        required_skills: team.required_skills,
        max_members: team.max_members,
      },
      {
        onSuccess: () => {
          toast({
            title: "Команда создана!",
            description: "Теперь вы можете приглашать участников",
          });
          navigate(`/hackathons/${hackathonId}/teams`);
        },
        onError: () => {
          toast({
            title: "Ошибка создания команды",
            description: "Попробуйте ещё раз позже",
            variant: "destructive",
          });
        },
        onSettled: () => {
          setIsCreating(false);
        },
      }
    );
  };

  return (
    <Layout>
      <PageHeader title="Создание команды" showBack />

      <div className="px-4 md:px-6 pb-8 max-w-2xl">
        {/* Team Name */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="mb-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Users className="w-5 h-5 text-primary" />
                Название команды
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Input
                value={team.name}
                onChange={(e) => setTeam({ ...team, name: e.target.value })}
                placeholder="Например: AI Visionaries"
                maxLength={50}
              />
              <p className="text-xs text-muted-foreground mt-2">
                {team.name.length}/50 символов
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Description */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="mb-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <FileText className="w-5 h-5 text-primary" />
                Описание
              </CardTitle>
            </CardHeader>
            <CardContent>
              <textarea
                value={team.description}
                onChange={(e) => setTeam({ ...team, description: e.target.value })}
                placeholder="Расскажите о вашей идее, целях и кого вы ищете в команду..."
                className="w-full h-32 px-4 py-3 rounded-xl bg-input/50 border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 resize-none"
                maxLength={500}
              />
              <p className="text-xs text-muted-foreground mt-2">
                {team.description.length}/500 символов
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Required Skills */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="mb-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Sparkles className="w-5 h-5 text-primary" />
                Нужные навыки
              </CardTitle>
            </CardHeader>
            <CardContent>
              {team.required_skills.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {team.required_skills.map((skill) => (
                    <SkillChip
                      key={skill}
                      skill={skill}
                      variant="accent"
                      onRemove={() => removeSkill(skill)}
                    />
                  ))}
                </div>
              )}

              <div className="relative">
                <Input
                  value={skillSearch}
                  onChange={(e) => setSkillSearch(e.target.value)}
                  placeholder="Добавить навык..."
                />
                
                {skillSearch && filteredSkills.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute top-full left-0 right-0 mt-2 p-2 glass-card rounded-xl max-h-48 overflow-y-auto z-10"
                  >
                    {filteredSkills.slice(0, 8).map((skill) => (
                      <button
                        key={skill}
                        onClick={() => addSkill(skill)}
                        className="w-full px-3 py-2 text-left text-sm rounded-lg hover:bg-primary/10 hover:text-primary transition-colors flex items-center gap-2"
                      >
                        <Plus className="w-4 h-4" />
                        {skill}
                      </button>
                    ))}
                  </motion.div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Team Size */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg">Размер команды</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                {[2, 3, 4, 5].map((size) => (
                  <button
                    key={size}
                    onClick={() => setTeam({ ...team, max_members: size })}
                    className={`w-12 h-12 rounded-xl font-medium transition-all ${
                      team.max_members === size
                        ? 'bg-primary text-primary-foreground shadow-neon-sm'
                        : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Максимальное количество участников
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Create Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Button
            variant="neon"
            size="xl"
            className="w-full"
            onClick={handleCreate}
            disabled={isCreating}
          >
            <Rocket className="w-5 h-5 mr-2" />
            {isCreating ? 'Создание...' : 'Создать команду'}
          </Button>
        </motion.div>
      </div>
    </Layout>
  );
};
