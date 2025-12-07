import { useState } from 'react';
import { motion } from 'framer-motion';
import { Layout } from '@/components/layout/Layout';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Coins } from 'lucide-react';
import { apiClient } from '@/api/client';
import { useQueryClient } from '@tanstack/react-query';
import { queryKeys, useCurrentUser } from '@/api/hooks';

interface Product {
  id: string;
  name: string;
  image: string;
  price: number;
  description: string;
}

const products: Product[] = [
  {
    id: 'powder',
    name: 'Порошок',
    image: '/itamkraken/powder.jpg', // Положите файл по пути public/itamkraken/powder.jpg (формат: jpg, png или webp)
    price: 50,
    description: 'Качественный порошок для ваших нужд',
  },
  {
    id: 'grass',
    name: 'Трава',
    image: '/itamkraken/grass.jpg', // Положите файл по пути public/itamkraken/grass.jpg (формат: jpg, png или webp)
    price: 30,
    description: 'Свежая трава высшего качества',
  },
];

export const ItamKrakenPage = () => {
  const { user } = useAuth();
  const { data: currentUser, refetch: refetchUser } = useCurrentUser();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePurchase = async () => {
    if (!selectedProduct || !user) return;
    
    const totalPrice = selectedProduct.price * quantity;
    if (user.coins < totalPrice) {
      toast({
        title: "Недостаточно монет",
        description: `Вам нужно ${totalPrice} монет, у вас ${user.coins}`,
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    try {
      const response = await apiClient.post('/itamkraken/purchase', {
        product_id: selectedProduct.id,
        quantity: quantity,
      });
      
      toast({
        title: "Покупка успешна",
        description: `Вы купили ${quantity} ${selectedProduct.name}. Осталось монет: ${response.coins_remaining}`,
      });
      
      // Обновляем данные пользователя
      queryClient.invalidateQueries({ queryKey: queryKeys.me });
      await refetchUser();
      
      setSelectedProduct(null);
      setQuantity(1);
    } catch (error: any) {
      toast({
        title: "Ошибка",
        description: error.response?.data?.detail || error.message || "Не удалось совершить покупку",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Layout>
      <PageHeader
        title="ItamКрякен"
        subtitle="Внутренний магазин"
      />

      <div className="px-4 md:px-6 pb-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
          {products.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="glass-card-hover overflow-hidden group cursor-pointer"
                onClick={() => setSelectedProduct(product)}
              >
                <div className="h-48 overflow-hidden bg-secondary">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    onError={(e) => {
                      e.currentTarget.src = 'https://via.placeholder.com/400x300/1a1a1a/fbbf24?text=' + encodeURIComponent(product.name);
                    }}
                  />
                </div>
                <CardContent className="p-5">
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    {product.name}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                    {product.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 text-primary font-bold">
                      <Coins className="w-4 h-4" />
                      <span>{product.price}</span>
                    </div>
                    <Button variant="outline" size="sm">
                      Купить
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Purchase Dialog */}
      <Dialog open={!!selectedProduct} onOpenChange={(open) => !open && setSelectedProduct(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Покупка: {selectedProduct?.name}</DialogTitle>
          </DialogHeader>
          {selectedProduct && (
            <div className="space-y-4">
              <div>
                <img
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                  className="w-full h-48 object-cover rounded-lg"
                  onError={(e) => {
                    e.currentTarget.src = 'https://via.placeholder.com/400x300/1a1a1a/fbbf24?text=' + encodeURIComponent(selectedProduct.name);
                  }}
                />
              </div>
              <div>
                <Label htmlFor="quantity">Количество</Label>
                <Input
                  id="quantity"
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="mt-1"
                />
              </div>
              <div className="p-4 bg-secondary/50 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-muted-foreground">Цена за единицу:</span>
                  <span className="font-semibold flex items-center gap-1">
                    <Coins className="w-4 h-4 text-primary" />
                    {selectedProduct.price}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-semibold">Итого:</span>
                  <span className="font-bold text-lg flex items-center gap-1 text-primary">
                    <Coins className="w-5 h-5" />
                    {selectedProduct.price * quantity}
                  </span>
                </div>
                {user && user.coins < selectedProduct.price * quantity && (
                  <p className="text-xs text-destructive mt-2">
                    Недостаточно монет. У вас: {user.coins}
                  </p>
                )}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setSelectedProduct(null)}
                >
                  Отмена
                </Button>
                <Button
                  variant="neon"
                  className="flex-1"
                  onClick={handlePurchase}
                  disabled={isProcessing || !user || user.coins < selectedProduct.price * quantity}
                >
                  {isProcessing ? 'Обработка...' : 'Купить'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Layout>
  );
};

