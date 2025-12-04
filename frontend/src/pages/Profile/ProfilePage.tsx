import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Save, Plus, Check, User, Briefcase, Target, Sparkles, LogOut, UserCircle } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SkillChip } from '@/components/common/SkillChip';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const availableSkills = [
  'JavaScript', 'TypeScript', 'React', 'Vue', 'Angular', 'Node.js',
  'Python', 'Machine Learning', 'Data Science', 'TensorFlow', 'PyTorch',
  'Go', 'Rust', 'Java', 'Kotlin', 'Swift', 'Flutter',
  'PostgreSQL', 'MongoDB', 'Redis', 'Docker', 'Kubernetes',
  'AWS', 'GCP', 'Azure', 'DevOps', 'CI/CD',
  'UI/UX Design', 'Figma', 'Product Management', 'Agile'
];

const roles = [
  { value: 'frontend', label: 'Frontend Developer' },
  { value: 'backend', label: 'Backend Developer' },
  { value: 'fullstack', label: 'Fullstack Developer' },
  { value: 'mobile', label: 'Mobile Developer' },
  { value: 'ml', label: 'ML Engineer' },
  { value: 'data', label: 'Data Scientist' },
  { value: 'designer', label: 'UI/UX Designer' },
  { value: 'pm', label: 'Product Manager' },
  { value: 'devops', label: 'DevOps Engineer' },
];

const experienceLevels = [
  { value: 'beginner', label: 'Beginner', description: 'Менее 1 года' },
  { value: 'intermediate', label: 'Intermediate', description: '1-3 года' },
  { value: 'advanced', label: 'Advanced', description: '3-5 лет' },
  { value: 'expert', label: 'Expert', description: '5+ лет' },
];

export const ProfilePage = () => {
  const { toast } = useToast();
  const { user, isAuthenticated, logout, showAuthModal } = useAuth();
  const navigate = useNavigate();
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Убираем автоматический показ модального окна - пусть Layout или ProtectedRoute это делает
  // useEffect(() => {
  //   // Проверяем авторизацию только если загрузка завершена
  //   if (!isAuthenticated && user === null) {
  //     // Небольшая задержка чтобы дать время токенам загрузиться
  //     const timer = setTimeout(() => {
  //       if (!isAuthenticated) {
  //         showAuthModal();
  //       }
  //     }, 500);
  //     return () => clearTimeout(timer);
  //   }
  // }, [isAuthenticated, user, showAuthModal]);
  
  const [profile, setProfile] = useState({
    bio: '',
    skills: [] as string[],
    desired_role: '',
    experience_level: '',
    looking_for_team: true,
    portfolio_url: '',
  });

  const [skillSearch, setSkillSearch] = useState('');

  const filteredSkills = availableSkills.filter(
    skill => 
      skill.toLowerCase().includes(skillSearch.toLowerCase()) &&
      !profile.skills.includes(skill)
  );

  const addSkill = (skill: string) => {
    if (!profile.skills.includes(skill)) {
      setProfile({ ...profile, skills: [...profile.skills, skill] });
    }
    setSkillSearch('');
  };

  const removeSkill = (skill: string) => {
    setProfile({ ...profile, skills: profile.skills.filter(s => s !== skill) });
  };

  const handleSave = async () => {
    setIsSaving(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setIsSaving(false);
    setShowSuccess(true);
    
    toast({
      title: "Профиль сохранён",
      description: "Ваши данные успешно обновлены",
    });
    
    setTimeout(() => setShowSuccess(false), 2000);
  };

  if (!isAuthenticated || !user) {
    return (
      <Layout>
        <PageHeader title="Профиль" showBack />
        <div className="px-4 md:px-6 pb-8">
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-muted-foreground">Пожалуйста, авторизуйтесь для просмотра профиля</p>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <PageHeader
        title="Профиль"
        subtitle={user.username ? `@${user.username}` : user.first_name || 'Пользователь'}
        showBack
      />

      <div className="px-4 md:px-6 pb-8 max-w-2xl">
        {/* User Info Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4"
        >
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground font-bold text-2xl">
                  {user.first_name?.[0] || user.username?.[0] || 'U'}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">
                    {user.first_name} {user.last_name}
                  </h3>
                  {user.username && (
                    <p className="text-muted-foreground">@{user.username}</p>
                  )}
                  <p className="text-sm text-muted-foreground mt-1">
                    {user.role === 'organizer' ? 'Организатор' : 'Участник'}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    logout();
                    navigate('/');
                    toast({
                      title: "Выход выполнен",
                      description: "Вы успешно вышли из аккаунта",
                    });
                  }}
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Выйти
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Profile Form */}
        {/* Bio */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="mb-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <User className="w-5 h-5 text-primary" />
                О себе
              </CardTitle>
            </CardHeader>
            <CardContent>
              <textarea
                value={profile.bio}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                placeholder="Расскажите о своём опыте, интересах и что вы ищете в команде..."
                className="w-full h-32 px-4 py-3 rounded-xl bg-input/50 border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 resize-none"
              />
            </CardContent>
          </Card>
        </motion.div>

        {/* Skills */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="mb-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Sparkles className="w-5 h-5 text-primary" />
                Навыки
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* Selected Skills */}
              <AnimatePresence>
                {profile.skills.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-wrap gap-2 mb-4"
                  >
                    {profile.skills.map((skill) => (
                      <SkillChip
                        key={skill}
                        skill={skill}
                        variant="primary"
                        onRemove={() => removeSkill(skill)}
                      />
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Skill Search */}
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

        {/* Desired Role */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="mb-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Briefcase className="w-5 h-5 text-primary" />
                Желаемая роль
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {roles.map((role) => (
                  <button
                    key={role.value}
                    onClick={() => setProfile({ ...profile, desired_role: role.value })}
                    className={`px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      profile.desired_role === role.value
                        ? 'bg-primary text-primary-foreground shadow-neon-sm'
                        : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                    }`}
                  >
                    {role.label}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Experience Level */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="mb-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Target className="w-5 h-5 text-primary" />
                Уровень опыта
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-2">
                {experienceLevels.map((level) => (
                  <button
                    key={level.value}
                    onClick={() => setProfile({ ...profile, experience_level: level.value })}
                    className={`px-3 py-3 rounded-xl text-left transition-all ${
                      profile.experience_level === level.value
                        ? 'bg-primary text-primary-foreground shadow-neon-sm'
                        : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                    }`}
                  >
                    <div className="font-medium text-sm">{level.label}</div>
                    <div className={`text-xs ${
                      profile.experience_level === level.value 
                        ? 'text-primary-foreground/70' 
                        : 'text-muted-foreground'
                    }`}>
                      {level.description}
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Portfolio */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg">Портфолио (опционально)</CardTitle>
            </CardHeader>
            <CardContent>
              <Input
                value={profile.portfolio_url}
                onChange={(e) => setProfile({ ...profile, portfolio_url: e.target.value })}
                placeholder="https://github.com/username"
              />
            </CardContent>
          </Card>
        </motion.div>

        {/* Save Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Button
            variant="neon"
            size="xl"
            className="w-full"
            onClick={handleSave}
            disabled={isSaving}
          >
            <AnimatePresence mode="wait">
              {showSuccess ? (
                <motion.div
                  key="success"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="flex items-center"
                >
                  <Check className="w-5 h-5 mr-2" />
                  Сохранено!
                </motion.div>
              ) : (
                <motion.div
                  key="save"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="flex items-center"
                >
                  <Save className="w-5 h-5 mr-2" />
                  {isSaving ? 'Сохранение...' : 'Сохранить анкету'}
                </motion.div>
              )}
            </AnimatePresence>
          </Button>
        </motion.div>
      </div>
    </Layout>
  );
};
