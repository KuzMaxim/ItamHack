import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Layout } from '@/components/layout/Layout';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useCasinoBets, useSpinWheel, useSpinSlot } from '@/api/hooks';
import { Coins, Trophy, X, RotateCw, Zap } from 'lucide-react';
import { PageLoader } from '@/components/common/LoadingSpinner';

const WHEEL_SECTORS = [
  { id: 'sector_1', label: 'x2', multiplier: 2.0, color: 'from-blue-500 to-blue-600' },
  { id: 'sector_2', label: 'x3', multiplier: 3.0, color: 'from-green-500 to-green-600' },
  { id: 'sector_3', label: 'x2', multiplier: 2.0, color: 'from-yellow-500 to-yellow-600' },
  { id: 'sector_4', label: 'x10', multiplier: 10.0, color: 'from-purple-500 to-purple-600' },
  { id: 'sector_5', label: 'x5', multiplier: 5.0, color: 'from-red-500 to-red-600' },
];

const SLOT_SYMBOLS: Record<string, { emoji: string; label: string; multiplier: number }> = {
  cherry: { emoji: '🍒', label: 'Вишня', multiplier: 2.0 },
  lemon: { emoji: '🍋', label: 'Лимон', multiplier: 3.0 },
  orange: { emoji: '🍊', label: 'Апельсин', multiplier: 5.0 },
  grape: { emoji: '🍇', label: 'Виноград', multiplier: 10.0 },
  watermelon: { emoji: '🍉', label: 'Арбуз', multiplier: 15.0 },
  star: { emoji: '⭐', label: 'Звезда', multiplier: 20.0 },
  diamond: { emoji: '💎', label: 'Алмаз', multiplier: 50.0 },
};

export const CasinoPage = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [betAmount, setBetAmount] = useState(10);
  const [isSpinning, setIsSpinning] = useState(false);
  const [lastResult, setLastResult] = useState<{ sector: string; win: boolean; winAmount: number } | null>(null);
  const [rotation, setRotation] = useState(0);
  
  // Slot machine state
  const [slotBetAmount, setSlotBetAmount] = useState(10);
  const [isSlotSpinning, setIsSlotSpinning] = useState(false);
  const [slotReels, setSlotReels] = useState<string[]>(['cherry', 'cherry', 'cherry']);
  const [slotResult, setSlotResult] = useState<{ reels: string[]; win: boolean; winAmount: number } | null>(null);
  
  const { data: bets, isLoading: isLoadingBets } = useCasinoBets();
  const spinWheel = useSpinWheel();
  const spinSlot = useSpinSlot();

  const handleSpin = async () => {
    if (!user) {
      toast({
        title: "Ошибка",
        description: "Необходима авторизация",
        variant: "destructive",
      });
      return;
    }

    if (user.coins < betAmount) {
      toast({
        title: "Недостаточно монет",
        description: `У вас ${user.coins} монет, требуется ${betAmount}`,
        variant: "destructive",
      });
      return;
    }

    setIsSpinning(true);
    setLastResult(null);

    try {
      const result = await spinWheel.mutateAsync({ bet_amount: betAmount });
      
      // Анимация вращения
      const spins = 5 + Math.random() * 3; // 5-8 оборотов
      const sectorIndex = WHEEL_SECTORS.findIndex(s => s.id === result.sector);
      const sectorAngle = (360 / WHEEL_SECTORS.length) * sectorIndex;
      const finalRotation = rotation + spins * 360 - sectorAngle;
      
      setRotation(finalRotation);
      
      setTimeout(() => {
        setLastResult({
          sector: result.sector,
          win: result.win,
          winAmount: result.win_amount,
        });
        setIsSpinning(false);
        
        if (result.win) {
          toast({
            title: "🎉 Победа!",
            description: `Вы выиграли ${result.win_amount} монет!`,
          });
        } else {
          toast({
            title: "Не повезло",
            description: "Попробуйте еще раз!",
            variant: "destructive",
          });
        }
      }, 3000);
    } catch (error: any) {
      setIsSpinning(false);
      toast({
        title: "Ошибка",
        description: error.message || "Не удалось сделать ставку",
        variant: "destructive",
      });
    }
  };

  const handleSlotSpin = async () => {
    if (!user) {
      toast({
        title: "Ошибка",
        description: "Необходима авторизация",
        variant: "destructive",
      });
      return;
    }

    if (user.coins < slotBetAmount) {
      toast({
        title: "Недостаточно монет",
        description: `У вас ${user.coins} монет, требуется ${slotBetAmount}`,
        variant: "destructive",
      });
      return;
    }

    setIsSlotSpinning(true);
    setSlotResult(null);

    try {
      const result = await spinSlot.mutateAsync({ bet_amount: slotBetAmount });
      
      // Анимация вращения барабанов
      const spinDuration = 2000;
      const spinInterval = 100;
      let elapsed = 0;
      
      const spinAnimation = setInterval(() => {
        elapsed += spinInterval;
        setSlotReels([
          Object.keys(SLOT_SYMBOLS)[Math.floor(Math.random() * Object.keys(SLOT_SYMBOLS).length)],
          Object.keys(SLOT_SYMBOLS)[Math.floor(Math.random() * Object.keys(SLOT_SYMBOLS).length)],
          Object.keys(SLOT_SYMBOLS)[Math.floor(Math.random() * Object.keys(SLOT_SYMBOLS).length)],
        ]);
        
        if (elapsed >= spinDuration) {
          clearInterval(spinAnimation);
          setSlotReels(result.reels);
          setSlotResult({
            reels: result.reels,
            win: result.win,
            winAmount: result.win_amount,
          });
          setIsSlotSpinning(false);
          
          if (result.win) {
            toast({
              title: "🎉 Победа!",
              description: `Вы выиграли ${result.win_amount} монет!`,
            });
          } else {
            toast({
              title: "Не повезло",
              description: "Попробуйте еще раз!",
              variant: "destructive",
            });
          }
        }
      }, spinInterval);
    } catch (error: any) {
      setIsSlotSpinning(false);
      toast({
        title: "Ошибка",
        description: error.message || "Не удалось сделать ставку",
        variant: "destructive",
      });
    }
  };

  if (isLoadingBets) {
    return (
      <Layout>
        <PageLoader />
      </Layout>
    );
  }

  return (
    <Layout>
      <PageHeader
        title="🎰 Itam.Dodep"
        subtitle={`Ваш баланс: ${user?.coins || 0} монет`}
        showBack
      />

      <div className="px-4 md:px-6 pb-8 max-w-4xl mx-auto">
        {/* Wheel */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RotateCw className="w-5 h-5 text-primary" />
              Колесо фортуны
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center gap-6">
              {/* Wheel Visual */}
              <div className="relative w-[333px] h-[333px] mx-auto">
                <svg
                  className="w-full h-full"
                  viewBox="0 0 200 200"
                  style={{ transform: 'rotate(-90deg)' }}
                >
                  <defs>
                    {WHEEL_SECTORS.map((sector, index) => {
                      const startAngle = (360 / WHEEL_SECTORS.length) * index;
                      const endAngle = (360 / WHEEL_SECTORS.length) * (index + 1);
                      const startAngleRad = (startAngle * Math.PI) / 180;
                      const endAngleRad = (endAngle * Math.PI) / 180;
                      
                      const x1 = 100 + 100 * Math.cos(startAngleRad);
                      const y1 = 100 + 100 * Math.sin(startAngleRad);
                      const x2 = 100 + 100 * Math.cos(endAngleRad);
                      const y2 = 100 + 100 * Math.sin(endAngleRad);
                      const largeArc = endAngle - startAngle > 180 ? 1 : 0;
                      
                      return (
                        <linearGradient key={sector.id} id={`gradient-${index}`} x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor={sector.color.includes('blue') ? '#3b82f6' : 
                                                       sector.color.includes('green') ? '#10b981' :
                                                       sector.color.includes('yellow') ? '#eab308' :
                                                       sector.color.includes('purple') ? '#a855f7' :
                                                       sector.color.includes('red') ? '#ef4444' : '#3b82f6'} />
                          <stop offset="100%" stopColor={sector.color.includes('blue') ? '#2563eb' : 
                                                         sector.color.includes('green') ? '#059669' :
                                                         sector.color.includes('yellow') ? '#ca8a04' :
                                                         sector.color.includes('purple') ? '#9333ea' :
                                                         sector.color.includes('red') ? '#dc2626' : '#2563eb'} />
                        </linearGradient>
                      );
                    })}
                  </defs>
                  <motion.g
                    animate={{ rotate: rotation }}
                    transition={{ duration: 3, ease: "easeOut" }}
                    style={{ transformOrigin: '100px 100px' }}
                  >
                    {WHEEL_SECTORS.map((sector, index) => {
                      const startAngle = (360 / WHEEL_SECTORS.length) * index;
                      const endAngle = (360 / WHEEL_SECTORS.length) * (index + 1);
                      const startAngleRad = (startAngle * Math.PI) / 180;
                      const endAngleRad = (endAngle * Math.PI) / 180;
                      
                      const x1 = 100 + 100 * Math.cos(startAngleRad);
                      const y1 = 100 + 100 * Math.sin(startAngleRad);
                      const x2 = 100 + 100 * Math.cos(endAngleRad);
                      const y2 = 100 + 100 * Math.sin(endAngleRad);
                      const largeArc = endAngle - startAngle > 180 ? 1 : 0;
                      
                      const midAngle = (startAngle + endAngle) / 2;
                      const midAngleRad = (midAngle * Math.PI) / 180;
                      const textRadius = 70;
                      const textX = 100 + textRadius * Math.cos(midAngleRad);
                      const textY = 100 + textRadius * Math.sin(midAngleRad);
                      
                      return (
                        <g key={sector.id}>
                          <path
                            d={`M 100 100 L ${x1} ${y1} A 100 100 0 ${largeArc} 1 ${x2} ${y2} Z`}
                            fill={`url(#gradient-${index})`}
                            stroke="white"
                            strokeWidth="2"
                          />
                          <text
                            x={textX}
                            y={textY}
                            fill="white"
                            fontSize="16"
                            fontWeight="600"
                            textAnchor="middle"
                            dominantBaseline="middle"
                            transform={`rotate(${midAngle + 90} ${textX} ${textY})`}
                            style={{ 
                              pointerEvents: 'none',
                              fontFamily: 'system-ui, -apple-system, sans-serif',
                              letterSpacing: '0.5px'
                            }}
                          >
                            {sector.label}
                          </text>
                        </g>
                      );
                    })}
                  </motion.g>
                </svg>
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 w-0 h-0 border-l-8 border-r-8 border-t-8 border-transparent border-t-primary z-10" />
              </div>

              {/* Bet Input */}
              <div className="w-full max-w-xs space-y-4">
                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">
                    Сумма ставки
                  </label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      value={betAmount}
                      onChange={(e) => setBetAmount(Math.max(1, parseInt(e.target.value) || 1))}
                      min={1}
                      max={user?.coins || 0}
                      className="flex-1"
                      disabled={isSpinning}
                    />
                    <Button
                      variant="outline"
                      onClick={() => setBetAmount(Math.min(10, user?.coins || 0))}
                      disabled={isSpinning}
                    >
                      Min
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setBetAmount(Math.floor((user?.coins || 0) / 2))}
                      disabled={isSpinning}
                    >
                      1/2
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setBetAmount(user?.coins || 0)}
                      disabled={isSpinning}
                    >
                      Max
                    </Button>
                  </div>
                </div>

                <Button
                  variant="neon"
                  size="xl"
                  className="w-full"
                  onClick={handleSpin}
                  disabled={isSpinning || !user || user.coins < betAmount}
                >
                  {isSpinning ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                      className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full"
                    />
                  ) : (
                    <>
                      <RotateCw className="w-5 h-5 mr-2" />
                      Крутить за {betAmount} монет
                    </>
                  )}
                </Button>
              </div>

              {/* Last Result */}
              <AnimatePresence>
                {lastResult && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className={`p-4 rounded-xl ${
                      lastResult.win
                        ? 'bg-green-500/20 border-2 border-green-500'
                        : 'bg-red-500/20 border-2 border-red-500'
                    }`}
                  >
                    {lastResult.win ? (
                      <div className="flex items-center gap-2 text-green-400">
                        <Trophy className="w-5 h-5" />
                        <span className="font-bold">Выигрыш: {lastResult.winAmount} монет!</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-red-400">
                        <X className="w-5 h-5" />
                        <span>Не повезло, попробуйте еще раз!</span>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </CardContent>
        </Card>

        {/* Slot Machine */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-primary" />
              Однорукий бандит
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center gap-6">
              {/* Slot Reels */}
              <div className="flex gap-4 items-center justify-center">
                {slotReels.map((symbol, index) => (
                  <motion.div
                    key={index}
                    className="w-24 h-24 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 border-2 border-primary/30 flex items-center justify-center text-6xl shadow-lg"
                    animate={isSlotSpinning ? {
                      scale: [1, 1.1, 1],
                      rotate: [0, 5, -5, 0],
                    } : {}}
                    transition={{ duration: 0.2, repeat: isSlotSpinning ? Infinity : 0 }}
                  >
                    {SLOT_SYMBOLS[symbol]?.emoji || '🍒'}
                  </motion.div>
                ))}
              </div>

              {/* Bet Input */}
              <div className="w-full max-w-xs space-y-4">
                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">
                    Сумма ставки
                  </label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      value={slotBetAmount}
                      onChange={(e) => setSlotBetAmount(Math.max(1, parseInt(e.target.value) || 1))}
                      min={1}
                      max={user?.coins || 0}
                      className="flex-1"
                      disabled={isSlotSpinning}
                    />
                    <Button
                      variant="outline"
                      onClick={() => setSlotBetAmount(Math.min(10, user?.coins || 0))}
                      disabled={isSlotSpinning}
                    >
                      Min
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setSlotBetAmount(Math.floor((user?.coins || 0) / 2))}
                      disabled={isSlotSpinning}
                    >
                      1/2
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setSlotBetAmount(user?.coins || 0)}
                      disabled={isSlotSpinning}
                    >
                      Max
                    </Button>
                  </div>
                </div>

                <Button
                  variant="neon"
                  size="xl"
                  className="w-full"
                  onClick={handleSlotSpin}
                  disabled={isSlotSpinning || !user || user.coins < slotBetAmount}
                >
                  {isSlotSpinning ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                      className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full"
                    />
                  ) : (
                    <>
                      <Zap className="w-5 h-5 mr-2" />
                      Крутить за {slotBetAmount} монет
                    </>
                  )}
                </Button>
              </div>

              {/* Last Result */}
              <AnimatePresence>
                {slotResult && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className={`p-4 rounded-xl ${
                      slotResult.win
                        ? 'bg-green-500/20 border-2 border-green-500'
                        : 'bg-red-500/20 border-2 border-red-500'
                    }`}
                  >
                    {slotResult.win ? (
                      <div className="flex items-center gap-2 text-green-400">
                        <Trophy className="w-5 h-5" />
                        <span className="font-bold">Выигрыш: {slotResult.winAmount} монет!</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-red-400">
                        <X className="w-5 h-5" />
                        <span>Не повезло, попробуйте еще раз!</span>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Payout Info */}
              <div className="text-sm text-muted-foreground text-center max-w-md">
                <p className="mb-2 font-semibold">Выигрышные комбинации:</p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>3 одинаковых: полный выигрыш</div>
                  <div>2 одинаковых: 30% от выигрыша</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bet History */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Coins className="w-5 h-5 text-primary" />
              История ставок
            </CardTitle>
          </CardHeader>
          <CardContent>
            {bets && bets.length > 0 ? (
              <div className="space-y-2">
                {bets.slice(0, 10).map((bet) => (
                  <div
                    key={bet.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-secondary/50"
                  >
                    <div>
                      <div className="font-medium">
                        Ставка: {bet.bet_amount} монет
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {new Date(bet.created_at).toLocaleString('ru-RU')}
                      </div>
                    </div>
                    <div className="text-right">
                      {bet.win_amount ? (
                        <div className="text-green-400 font-bold">
                          +{bet.win_amount} монет
                        </div>
                      ) : (
                        <div className="text-red-400">Проигрыш</div>
                      )}
                      <div className="text-xs text-muted-foreground">
                        x{bet.multiplier}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">
                Нет истории ставок
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

