import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, ExternalLink, CheckCircle2, ArrowLeft, Copy, Check } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { apiClient, setAuthToken, setRefreshToken } from '@/api/client';
import type { User } from '@/api/types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: User, accessToken: string, refreshToken: string) => void;
}

type AuthStep = 'username' | 'code';

export const AuthModal = ({ isOpen, onClose, onSuccess }: AuthModalProps) => {
  const { toast } = useToast();
  const [step, setStep] = useState<AuthStep>('username');
  const [username, setUsername] = useState('');
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [generatedCode, setGeneratedCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [checkIntervalId, setCheckIntervalId] = useState<NodeJS.Timeout | null>(null);

  const handleSubmitUsername = async () => {
    if (!username.trim()) {
      toast({
        title: "Ошибка",
        description: "Введите ваш Telegram username",
        variant: "destructive",
      });
      return;
    }

    // Останавливаем предыдущий polling если он есть
    if (checkIntervalId) {
      clearInterval(checkIntervalId);
      setCheckIntervalId(null);
    }

    setIsLoading(true);
    
    try {
      const response = await apiClient.post<{ code: string; message: string }>('/auth/generate-code', {
        username: username.trim().replace('@', ''),
      });
      
      setGeneratedCode(response.code);
      setStep('code');
      
      toast({
        title: "Код отправлен",
        description: `Отправьте код ${response.code} боту @ZZZ_Goida_bot`,
      });
      
      // Начинаем проверку статуса авторизации каждые 2 секунды
      const checkInterval = setInterval(async () => {
        try {
          const statusResponse = await apiClient.post<{
            access_token: string;
            refresh_token: string;
            user: User;
          }>('/auth/check-status', {
            username: username.trim().replace('@', ''),
          });
          
          // Авторизация успешна
          clearInterval(checkInterval);
          setCheckIntervalId(null);
          
          // Сохраняем токены ПЕРЕД вызовом onSuccess
          setAuthToken(statusResponse.access_token);
          setRefreshToken(statusResponse.refresh_token);
          localStorage.setItem('user', JSON.stringify(statusResponse.user));
          
          // Небольшая задержка чтобы токены успели сохраниться
          await new Promise(resolve => setTimeout(resolve, 100));
          
          onSuccess(statusResponse.user, statusResponse.access_token, statusResponse.refresh_token);
          
          toast({
            title: "Успешная авторизация",
            description: "Добро пожаловать!",
          });
          
          // Сброс формы
          setStep('username');
          setUsername('');
          setCode('');
          setGeneratedCode('');
          onClose();
        } catch (error: any) {
          // Игнорируем ошибки проверки статуса (пользователь еще не отправил код боту)
          // Если это сообщение о том, что токены уже выданы, останавливаем polling
          const errorMessage = error.message || error.toString() || '';
          if (errorMessage.includes('Tokens already issued')) {
            clearInterval(checkInterval);
            setCheckIntervalId(null);
          }
        }
      }, 2000);
      
      setCheckIntervalId(checkInterval);
      
      // Останавливаем проверку через 5 минут
      setTimeout(() => {
        clearInterval(checkInterval);
        setCheckIntervalId(null);
      }, 5 * 60 * 1000);
    } catch (error: any) {
      toast({
        title: "Ошибка",
        description: error.message || "Не удалось сгенерировать код",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    if (step === 'code') {
      setStep('username');
      setCode('');
    }
  };

  const handleClose = () => {
    // Останавливаем polling если он активен
    if (checkIntervalId) {
      clearInterval(checkIntervalId);
      setCheckIntervalId(null);
    }
    setStep('username');
    setUsername('');
    setCode('');
    setGeneratedCode('');
    onClose();
  };

  // Очищаем interval при размонтировании компонента
  useEffect(() => {
    return () => {
      if (checkIntervalId) {
        clearInterval(checkIntervalId);
      }
    };
  }, [checkIntervalId]);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-md glass-card border-primary/20 neon-border rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-center neon-glow-text">
            Авторизация
          </DialogTitle>
        </DialogHeader>

        <AnimatePresence mode="wait">
          {step === 'username' && (
            <motion.div
              key="username"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-4"
            >
              <div className="text-center mb-4">
                <p className="text-muted-foreground text-sm">
                  Введите ваш Telegram username для получения кода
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
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && username.trim()) {
                        handleSubmitUsername();
                      }
                    }}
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
                <h3 className="text-lg font-semibold mb-2">
                  Отправьте код боту
                </h3>
                <p className="text-muted-foreground text-sm mb-3">
                  Отправьте код <span className="text-primary font-mono font-bold text-lg">{generatedCode}</span> боту @ZZZ_Goida_bot
                </p>
                <div className="flex items-center justify-center gap-2 mb-3">
                  <span className="text-primary font-mono font-bold text-xl px-3 py-1 bg-primary/10 rounded-lg">
                    {generatedCode}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(generatedCode);
                        setCopied(true);
                        toast({
                          title: "Код скопирован",
                          description: "Код скопирован в буфер обмена",
                        });
                        setTimeout(() => setCopied(false), 2000);
                      } catch (err) {
                        toast({
                          title: "Ошибка",
                          description: "Не удалось скопировать код",
                          variant: "destructive",
                        });
                      }
                    }}
                    className="h-8 w-8 p-0"
                  >
                    {copied ? (
                      <Check className="w-4 h-4 text-green-500" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                </div>
                <p className="text-muted-foreground text-sm mb-4">
                  После отправки кода боту авторизация подтвердится автоматически
                </p>
                <motion.div
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="text-primary text-sm"
                >
                  Ожидание подтверждения...
                </motion.div>
              </div>

              <div className="space-y-4">
                <Button
                  variant="neon"
                  size="lg"
                  className="w-full"
                  onClick={() => window.open('https://t.me/ZZZ_Goida_bot', '_blank')}
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Открыть бота @ZZZ_Goida_bot
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
};

