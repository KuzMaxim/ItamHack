import { useState } from 'react';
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

  const handleVerifyCode = async () => {
    if (!code.trim() || code.length !== 6) {
      toast({
        title: "Ошибка",
        description: "Введите 6-значный код",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    
    try {
      const response = await apiClient.post<{
        access_token: string;
        refresh_token: string;
        user: User;
      }>('/auth/verify-code', {
        username: username.trim().replace('@', ''),
        code: code.trim(),
      });
      
      // Сохраняем токены ПЕРЕД вызовом onSuccess
      setAuthToken(response.access_token);
      setRefreshToken(response.refresh_token);
      localStorage.setItem('user', JSON.stringify(response.user));
      
      // Небольшая задержка чтобы токены успели сохраниться
      await new Promise(resolve => setTimeout(resolve, 100));
      
      onSuccess(response.user, response.access_token, response.refresh_token);
      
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
      toast({
        title: "Неверный код",
        description: error.message || "Проверьте код и попробуйте снова",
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
    setStep('username');
    setUsername('');
    setCode('');
    setGeneratedCode('');
    onClose();
  };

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
                  Введите код от бота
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
                <p className="text-muted-foreground text-sm">
                  Затем введите код, который бот отправит вам в ответ
                </p>
              </div>

              <div className="space-y-4">
                <Input
                  placeholder="Код подтверждения"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="text-center text-xl tracking-widest font-mono"
                  maxLength={6}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && code.length === 6) {
                      handleVerifyCode();
                    }
                  }}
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
                  variant="outline"
                  size="sm"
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

