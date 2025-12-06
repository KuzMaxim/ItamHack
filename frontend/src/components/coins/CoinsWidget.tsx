import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Coins, Wallet, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAuth } from '@/contexts/AuthContext';
import { useDepositCoins } from '@/api/hooks';
import { useToast } from '@/hooks/use-toast';

export const CoinsWidget = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [showDialog, setShowDialog] = useState(false);
  const [amount, setAmount] = useState(100);
  const [isProcessing, setIsProcessing] = useState(false);
  const depositCoins = useDepositCoins();

  const handleDeposit = async () => {
    if (!user) {
      toast({
        title: "Ошибка",
        description: "Необходима авторизация",
        variant: "destructive",
      });
      return;
    }

    if (amount < 10) {
      toast({
        title: "Ошибка",
        description: "Минимальная сумма пополнения: 10 монет",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    try {
      await depositCoins.mutateAsync({
        amount,
        payment_method: 'telegram_stars',
      });
      
      toast({
        title: "Транзакция создана",
        description: "Ожидайте подтверждения платежа",
      });
      setShowDialog(false);
    } catch (error: any) {
      toast({
        title: "Ошибка",
        description: error.message || "Не удалось создать транзакцию",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <>
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setShowDialog(true)}
        className="fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 rounded-lg shadow-lg hover:shadow-xl transition-all"
      >
        <Coins className="w-5 h-5 text-white" />
        <span className="text-white font-bold text-lg">{user?.coins || 0}</span>
      </motion.button>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Wallet className="w-5 h-5 text-primary" />
              Пополнение баланса
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">
                Сумма пополнения (монет)
              </label>
              <Input
                type="number"
                value={amount}
                onChange={(e) => setAmount(Math.max(10, parseInt(e.target.value) || 10))}
                min={10}
                placeholder="100"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Минимальная сумма: 10 монет
              </p>
            </div>

            <div className="p-4 bg-secondary/50 rounded-lg">
              <p className="text-sm font-semibold mb-2">Способ оплаты:</p>
              <div className="flex items-center gap-2">
                <Wallet className="w-4 h-4 text-primary" />
                <span className="text-sm">Telegram Stars</span>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                После создания транзакции бот отправит вам предложение оплаты через Telegram Stars
              </p>
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowDialog(false)}
              >
                Отмена
              </Button>
              <Button
                variant="neon"
                className="flex-1"
                onClick={handleDeposit}
                disabled={isProcessing || amount < 10}
              >
                {isProcessing ? 'Создание...' : 'Пополнить'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

