import { motion } from 'framer-motion';
import { Search, Sparkles, Plus, Edit, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Layout } from '@/components/layout/Layout';
import { PageHeader } from '@/components/common/PageHeader';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { HackathonCard } from './HackathonCard';
import { PageLoader } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { HackathonForm } from '@/components/hackathons/HackathonForm';
import { useHackathons, useCreateHackathon, useUpdateHackathon, useDeleteHackathon } from '@/api/hooks';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export const HackathonsPage = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingHackathon, setEditingHackathon] = useState<any>(null);
  const [deletingHackathon, setDeletingHackathon] = useState<any>(null);
  const { data, isLoading } = useHackathons();
  const createHackathon = useCreateHackathon();
  const updateHackathon = useUpdateHackathon();
  const deleteHackathon = useDeleteHackathon();

  const hackathons = data ?? [];
  const isOrganizer = user?.role === 'organizer' || user?.role === 'admin';

  // Filter hackathons by search query
  const filteredHackathons = hackathons.filter(
    (h) =>
      h.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      h.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreate = async (data: any) => {
    try {
      await createHackathon.mutateAsync(data);
      toast({
        title: "Успех",
        description: "Хакатон создан",
      });
      setShowForm(false);
    } catch (error: any) {
      toast({
        title: "Ошибка",
        description: error.message || "Не удалось создать хакатон",
        variant: "destructive",
      });
    }
  };

  const handleUpdate = async (data: any) => {
    if (!editingHackathon) return;
    try {
      await updateHackathon.mutateAsync({ id: editingHackathon.id, data });
      toast({
        title: "Успех",
        description: "Хакатон обновлен",
      });
      setEditingHackathon(null);
    } catch (error: any) {
      toast({
        title: "Ошибка",
        description: error.message || "Не удалось обновить хакатон",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async () => {
    if (!deletingHackathon) return;
    try {
      await deleteHackathon.mutateAsync(deletingHackathon.id);
      toast({
        title: "Успех",
        description: "Хакатон удален",
      });
      setDeletingHackathon(null);
    } catch (error: any) {
      toast({
        title: "Ошибка",
        description: error.message || "Не удалось удалить хакатон",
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

  return (
    <Layout>
      <PageHeader
        title="Хакатоны"
        subtitle="Найди свой следующий challenge"
      />

      <div className="px-4 md:px-6">
        {/* Header with Create Button */}
        <div className="flex items-center justify-between mb-6">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative flex-1 max-w-md"
          >
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Поиск хакатонов..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </motion.div>
          {isOrganizer && (
            <Button
              variant="neon"
              onClick={() => {
                setEditingHackathon(null);
                setShowForm(true);
              }}
              className="ml-4"
            >
              <Plus className="w-4 h-4 mr-2" />
              Создать хакатон
            </Button>
          )}
        </div>

        {/* Hackathons Grid */}
        {filteredHackathons.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredHackathons.map((hackathon, index) => (
              <div key={hackathon.id} className="relative">
                <HackathonCard hackathon={hackathon} index={index} />
                {isOrganizer && (
                  <div className="absolute top-2 right-2 flex gap-2 z-10">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setEditingHackathon(hackathon);
                        setShowForm(true);
                      }}
                      className="h-8 w-8 p-0"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => setDeletingHackathon(hackathon)}
                      className="h-8 w-8 p-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Sparkles}
            title="Хакатоны не найдены"
            description="Попробуйте изменить параметры поиска"
          />
        )}
      </div>

      {/* Create/Edit Form */}
      <HackathonForm
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
          setEditingHackathon(null);
        }}
        onSubmit={editingHackathon ? handleUpdate : handleCreate}
        hackathon={editingHackathon}
        isLoading={createHackathon.isPending || updateHackathon.isPending}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingHackathon} onOpenChange={(open) => !open && setDeletingHackathon(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить хакатон?</AlertDialogTitle>
            <AlertDialogDescription>
              Вы уверены, что хотите удалить "{deletingHackathon?.name}"? Это действие нельзя отменить.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Отмена</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
              Удалить
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Layout>
  );
};
