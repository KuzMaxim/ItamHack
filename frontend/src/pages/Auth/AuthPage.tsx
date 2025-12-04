import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, Smartphone, ExternalLink, Send, ArrowLeft, CheckCircle2, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

type AuthStep = 'initial' | 'username' | 'code' | 'success';

export const AuthPage = () => {
  const { user, isAuthenticated, logout, loginWithTelegram } = useAuth();
  const { toast } = useToast();
  const [step, setStep] = useState<AuthStep>('initial');
  const [username, setUsername] = useState('');
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [generatedCode, setGeneratedCode] = useState('');

  const handleStartTelegramAuth = () => {
    setStep('username');
  };

  const handleSubmitUsername = async () => {
    if (!username.trim()) {
      toast({
        title: "Ошибка",
        description: "Введите ваш Telegram username",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    
    // Generate a random 6-digit code
    const newCode = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedCode(newCode);
    
    // Simulate API call to send code to bot
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setIsLoading(false);
    setStep('code');
    
    toast({
      title: "Код отправлен",
      description: `Отправьте код ${newCode} боту @hackteam_bot`,
    });
  };

  const handleVerifyCode = async () => {
    if (!code.trim()) {
      toast({
        title: "Ошибка",
        description: "Введите код из Telegram",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    
    // Simulate verification
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // In production, this would verify with backend
    // For demo, accept the generated code
    if (code === generatedCode) {
      setStep('success');
      
      setTimeout(() => {
        loginWithTelegram(username);
      }, 2000);
    } else {
      toast({
        title: "Неверный код",
        description: "Проверьте код и попробуйте снова",
        variant: "destructive",
      });
    }
    
    setIsLoading(false);
  };

  const handleBack = () => {
    if (step === 'username') {
      setStep('initial');
    } else if (step === 'code') {
      setStep('username');
    }
  };

  const handleLogout = () => {
    logout();
    setStep('initial');
    setUsername('');
    setCode('');
    toast({
      title: "Выход выполнен",
      description: "Вы успешно вышли из аккаунта",
    });
  };

  // If user is authenticated, show logout option
  if (isAuthenticated && user) {
    return (
      <div className="min-h-screen bg-background cyber-grid flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <Card variant="neon">
            <CardContent className="p-6">
              <div className="flex flex-col items-center text-center">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground font-bold text-2xl mb-4">
                  {user.first_name?.[0] || user.username?.[0] || 'U'}
                </div>
                
                <h2 className="text-xl font-semibold mb-1">
                  {user.first_name} {user.last_name}
                </h2>
                {user.username && (
                  <p className="text-muted-foreground text-sm mb-6">
                    @{user.username}
                  </p>
                )}
                
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={handleLogout}
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Выйти из аккаунта
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background cyber-grid flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring" }}
          className="flex flex-col items-center mb-8"
        >
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-neon animate-glow-pulse mb-4">
            <Terminal className="w-10 h-10 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold text-foreground neon-glow-text">
            HackTeam
          </h1>
          <p className="text-muted-foreground mt-2 text-center">
            Найди команду для хакатона
          </p>
        </motion.div>

        {/* Auth Card */}
        <Card variant="neon">
          <CardContent className="p-6">
            <AnimatePresence mode="wait">
              {step === 'initial' && (
                <motion.div
                  key="initial"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="flex flex-col items-center text-center"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.1 }}
                    className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4"
                  >
                    <Smartphone className="w-8 h-8 text-primary" />
                  </motion.div>
                  
                  <h2 className="text-xl font-semibold mb-2">
                    Авторизация
                  </h2>
                  <p className="text-muted-foreground text-sm mb-6">
                    Войдите через Telegram для доступа к платформе
                  </p>

                  <div className="space-y-3 w-full">
                    <Button
                      variant="neon"
                      size="lg"
                      className="w-full"
                      onClick={handleStartTelegramAuth}
                    >
                      <Send className="w-4 h-4 mr-2" />
                      Войти через Telegram
                    </Button>
                    
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-border/50" />
                      </div>
                      <div className="relative flex justify-center text-xs">
                        <span className="bg-card px-2 text-muted-foreground">или</span>
                      </div>
                    </div>

                    <Button
                      variant="outline"
                      size="lg"
                      className="w-full"
                      onClick={() => window.open('https://t.me/hackteam_bot', '_blank')}
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Открыть в Telegram
                    </Button>
                  </div>
                </motion.div>
              )}

              {step === 'username' && (
                <motion.div
                  key="username"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleBack}
                    className="mb-2"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Назад
                  </Button>
                  
                  <div className="text-center mb-4">
                    <h2 className="text-xl font-semibold mb-2">
                      Введите Telegram username
                    </h2>
                    <p className="text-muted-foreground text-sm">
                      Мы отправим вам код для подтверждения
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">@</span>
                      <Input
                        placeholder="username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value.replace('@', ''))}
                        className="pl-8"
                      />
                    </div>
                    
                    <Button
                      variant="neon"
                      size="lg"
                      className="w-full"
                      onClick={handleSubmitUsername}
                      disabled={isLoading || !username.trim()}
                    >
                      {isLoading ? (
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                          className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full"
                        />
                      ) : (
                        <>
                          <Send className="w-4 h-4 mr-2" />
                          Получить код
                        </>
                      )}
                    </Button>
                  </div>
                </motion.div>
              )}

              {step === 'code' && (
                <motion.div
                  key="code"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleBack}
                    className="mb-2"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Назад
                  </Button>
                  
                  <div className="text-center mb-4">
                    <h2 className="text-xl font-semibold mb-2">
                      Введите код
                    </h2>
                    <p className="text-muted-foreground text-sm">
                      Отправьте код <span className="text-primary font-mono font-bold">{generatedCode}</span> боту @hackteam_bot, затем введите полученный ответ
                    </p>
                  </div>

                  <div className="space-y-4">
                    <Input
                      placeholder="Код подтверждения"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      className="text-center text-xl tracking-widest font-mono"
                      maxLength={6}
                    />
                    
                    <Button
                      variant="neon"
                      size="lg"
                      className="w-full"
                      onClick={handleVerifyCode}
                      disabled={isLoading || code.length !== 6}
                    >
                      {isLoading ? (
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                          className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full"
                        />
                      ) : (
                        'Подтвердить'
                      )}
                    </Button>

                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full"
                      onClick={() => window.open('https://t.me/hackteam_bot', '_blank')}
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Открыть бота
                    </Button>
                  </div>
                </motion.div>
              )}

              {step === 'success' && (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center text-center py-4"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", delay: 0.2 }}
                    className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mb-4"
                  >
                    <CheckCircle2 className="w-10 h-10 text-green-500" />
                  </motion.div>
                  
                  <h2 className="text-xl font-semibold mb-2 text-green-500">
                    Вы авторизованы!
                  </h2>
                  <p className="text-muted-foreground text-sm">
                    Перенаправление на главную...
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>

        {/* Features */}
        {step === 'initial' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-8 grid grid-cols-3 gap-4 text-center"
          >
            {[
              { emoji: '🔍', label: 'Поиск команд' },
              { emoji: '👥', label: 'Нетворкинг' },
              { emoji: '🚀', label: 'Быстрый старт' },
            ].map((feature, i) => (
              <motion.div
                key={feature.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 + i * 0.1 }}
                className="p-3"
              >
                <div className="text-2xl mb-1">{feature.emoji}</div>
                <p className="text-xs text-muted-foreground">{feature.label}</p>
              </motion.div>
            ))}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};
