import { useState } from 'react';
import { motion } from 'framer-motion';
import { Layout } from '@/components/layout/Layout';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import {
  useMarketplaceListings,
  useMyMarketplaceListings,
  useCreateMarketplaceListing,
  usePurchaseMarketplaceListing,
} from '@/api/hooks';
import { ShoppingCart, Plus, Coins, Server, Brain, Users, Filter, Package } from 'lucide-react';
import { PageLoader } from '@/components/common/LoadingSpinner';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { CreateMarketplaceListingRequest } from '@/api/types';

const LISTING_TYPES = [
  { value: 'llm_token', label: 'Токены LLM', icon: Brain },
  { value: 'server_rental', label: 'Аренда сервера', icon: Server },
  { value: 'hackathon_invitation', label: 'Приглашение в хакатон', icon: Users },
  { value: 'other', label: 'Другое', icon: Package },
];

export const MarketplacePage = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedType, setSelectedType] = useState<string>('');
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newListing, setNewListing] = useState<Partial<CreateMarketplaceListingRequest>>({
    listing_type: 'llm_token',
    title: '',
    description: '',
    price: 0,
  });

  const { data: listings, isLoading } = useMarketplaceListings(selectedType || undefined);
  const { data: myListings } = useMyMarketplaceListings();
  const createListing = useCreateMarketplaceListing();
  const purchaseListing = usePurchaseMarketplaceListing();

  const handleCreateListing = async () => {
    if (!newListing.title || !newListing.price) {
      toast({
        title: "Ошибка",
        description: "Заполните все обязательные поля",
        variant: "destructive",
      });
      return;
    }

    try {
      await createListing.mutateAsync(newListing as CreateMarketplaceListingRequest);
      toast({
        title: "Объявление создано",
        description: "Ваше объявление опубликовано на площадке",
      });
      setShowCreateDialog(false);
      setNewListing({
        listing_type: 'llm_token',
        title: '',
        description: '',
        price: 0,
      });
    } catch (error: any) {
      toast({
        title: "Ошибка",
        description: error.message || "Не удалось создать объявление",
        variant: "destructive",
      });
    }
  };

  const handlePurchase = async (listingId: number, price: number) => {
    if (!user) {
      toast({
        title: "Ошибка",
        description: "Необходима авторизация",
        variant: "destructive",
      });
      return;
    }

    if (user.coins < price) {
      toast({
        title: "Недостаточно монет",
        description: `У вас ${user.coins} монет, требуется ${price}`,
        variant: "destructive",
      });
      return;
    }

    try {
      await purchaseListing.mutateAsync(listingId);
      toast({
        title: "Покупка успешна",
        description: "Товар добавлен в ваш аккаунт",
      });
    } catch (error: any) {
      toast({
        title: "Ошибка",
        description: error.message || "Не удалось совершить покупку",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <PageLoader />
      </Layout>
    );
  }

  const filteredListings = listings?.filter(l => l.status === 'active') || [];

  return (
    <Layout>
      <PageHeader
        title="🛒 Площадка"
        subtitle={`Ваш баланс: ${user?.coins || 0} монет`}
        showBack
        actions={
          <Button variant="neon" onClick={() => setShowCreateDialog(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Создать объявление
          </Button>
        }
      />

      <div className="px-4 md:px-6 pb-8 max-w-6xl mx-auto">
        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 flex-wrap">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <Button
                variant={selectedType === '' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedType('')}
              >
                Все
              </Button>
              {LISTING_TYPES.map((type) => {
                const Icon = type.icon;
                return (
                  <Button
                    key={type.value}
                    variant={selectedType === type.value ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedType(type.value)}
                  >
                    <Icon className="w-4 h-4 mr-2" />
                    {type.label}
                  </Button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Listings */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredListings.map((listing) => {
            const TypeIcon = LISTING_TYPES.find(t => t.value === listing.listing_type)?.icon || ShoppingCart;
            return (
              <motion.div
                key={listing.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className="h-full flex flex-col">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <TypeIcon className="w-5 h-5 text-primary" />
                      {listing.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col">
                    {listing.description && (
                      <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
                        {listing.description}
                      </p>
                    )}

                    {/* Listing-specific info */}
                    {listing.listing_type === 'llm_token' && listing.token_amount && (
                      <div className="text-sm mb-2">
                        <strong>Токенов:</strong> {listing.token_amount}
                        {listing.llm_provider && ` (${listing.llm_provider})`}
                      </div>
                    )}

                    {listing.listing_type === 'server_rental' && listing.rental_hours && (
                      <div className="text-sm mb-2">
                        <strong>Часов аренды:</strong> {listing.rental_hours}
                      </div>
                    )}

                    {listing.listing_type === 'hackathon_invitation' && (
                      <div className="text-sm mb-2">
                        {listing.required_grade && (
                          <div><strong>Грейд:</strong> {listing.required_grade}</div>
                        )}
                        {listing.required_role && (
                          <div><strong>Роль:</strong> {listing.required_role}</div>
                        )}
                      </div>
                    )}

                    <div className="mt-auto pt-4 border-t border-border">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-2xl font-bold text-primary flex items-center gap-1">
                          <Coins className="w-5 h-5" />
                          {listing.price}
                        </span>
                      </div>
                      <Button
                        variant="neon"
                        className="w-full"
                        onClick={() => handlePurchase(listing.id, listing.price)}
                        disabled={!user || user.coins < listing.price || listing.seller_id === parseInt(user.id)}
                      >
                        <ShoppingCart className="w-4 h-4 mr-2" />
                        {listing.seller_id === parseInt(user.id) ? 'Ваше объявление' : 'Купить'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {filteredListings.length === 0 && (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-muted-foreground">
                Нет доступных объявлений
              </p>
            </CardContent>
          </Card>
        )}

        {/* Create Dialog */}
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Создать объявление</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Тип объявления</label>
                <select
                  value={newListing.listing_type}
                  onChange={(e) => setNewListing({ ...newListing, listing_type: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-lg bg-input border border-border"
                >
                  {LISTING_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Название *</label>
                <Input
                  value={newListing.title}
                  onChange={(e) => setNewListing({ ...newListing, title: e.target.value })}
                  placeholder="Название объявления"
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Описание</label>
                <textarea
                  value={newListing.description}
                  onChange={(e) => setNewListing({ ...newListing, description: e.target.value })}
                  placeholder="Описание товара/услуги"
                  className="w-full px-3 py-2 rounded-lg bg-input border border-border min-h-[100px]"
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Цена (монет) *</label>
                <Input
                  type="number"
                  value={newListing.price}
                  onChange={(e) => setNewListing({ ...newListing, price: parseInt(e.target.value) || 0 })}
                  min={1}
                />
              </div>

              {newListing.listing_type === 'llm_token' && (
                <>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Количество токенов</label>
                    <Input
                      type="number"
                      value={newListing.token_amount || ''}
                      onChange={(e) => setNewListing({ ...newListing, token_amount: parseInt(e.target.value) || undefined })}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Провайдер LLM</label>
                    <Input
                      value={newListing.llm_provider || ''}
                      onChange={(e) => setNewListing({ ...newListing, llm_provider: e.target.value || undefined })}
                      placeholder="OpenAI, Anthropic, etc."
                    />
                  </div>
                </>
              )}

              {newListing.listing_type === 'server_rental' && (
                <>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Часов аренды</label>
                    <Input
                      type="number"
                      value={newListing.rental_hours || ''}
                      onChange={(e) => setNewListing({ ...newListing, rental_hours: parseInt(e.target.value) || undefined })}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Характеристики сервера (JSON)</label>
                    <textarea
                      value={newListing.server_specs || ''}
                      onChange={(e) => setNewListing({ ...newListing, server_specs: e.target.value || undefined })}
                      placeholder='{"cpu": "4 cores", "ram": "8GB", ...}'
                      className="w-full px-3 py-2 rounded-lg bg-input border border-border min-h-[80px] font-mono text-xs"
                    />
                  </div>
                </>
              )}

              {newListing.listing_type === 'hackathon_invitation' && (
                <>
                  <div>
                    <label className="text-sm font-medium mb-2 block">ID хакатона</label>
                    <Input
                      type="number"
                      value={newListing.hackathon_id || ''}
                      onChange={(e) => setNewListing({ ...newListing, hackathon_id: parseInt(e.target.value) || undefined })}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Требуемый грейд</label>
                    <Input
                      value={newListing.required_grade || ''}
                      onChange={(e) => setNewListing({ ...newListing, required_grade: e.target.value || undefined })}
                      placeholder="junior, middle, senior"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Требуемая роль</label>
                    <Input
                      value={newListing.required_role || ''}
                      onChange={(e) => setNewListing({ ...newListing, required_role: e.target.value || undefined })}
                      placeholder="frontend, backend, etc."
                    />
                  </div>
                </>
              )}

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setShowCreateDialog(false)}
                >
                  Отмена
                </Button>
                <Button
                  variant="neon"
                  className="flex-1"
                  onClick={handleCreateListing}
                  disabled={createListing.isPending}
                >
                  {createListing.isPending ? 'Создание...' : 'Создать'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
};

