import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Textarea } from '@/components/ui/textarea';
import type { Hackathon } from '@/api/types';

interface HackathonFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  hackathon?: Hackathon | null;
  isLoading?: boolean;
}

export const HackathonForm = ({ isOpen, onClose, onSubmit, hackathon, isLoading = false }: HackathonFormProps) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    start_at: '',
    end_at: '',
    status: 'draft' as 'draft' | 'published' | 'archived',
  });

  useEffect(() => {
    if (hackathon) {
      // Адаптируем под структуру бэкенда
      setFormData({
        title: (hackathon as any).title || hackathon.name || '',
        description: hackathon.description || '',
        start_at: hackathon.start_date ? new Date(hackathon.start_date).toISOString().slice(0, 16) : '',
        end_at: hackathon.end_date ? new Date(hackathon.end_date).toISOString().slice(0, 16) : '',
        status: (hackathon as any).status || 'draft',
      });
    } else {
      setFormData({
        title: '',
        description: '',
        start_at: '',
        end_at: '',
        status: 'draft',
      });
    }
  }, [hackathon, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      title: formData.title,
      description: formData.description,
      start_at: new Date(formData.start_at).toISOString(),
      end_at: new Date(formData.end_at).toISOString(),
      status: formData.status,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{hackathon ? 'Редактировать хакатон' : 'Создать хакатон'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="title">Название</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
          </div>

          <div>
            <Label htmlFor="description">Описание</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="start_at">Дата и время начала</Label>
              <Input
                id="start_at"
                type="datetime-local"
                value={formData.start_at}
                onChange={(e) => setFormData({ ...formData, start_at: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="end_at">Дата и время окончания</Label>
              <Input
                id="end_at"
                type="datetime-local"
                value={formData.end_at}
                onChange={(e) => setFormData({ ...formData, end_at: e.target.value })}
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="status">Статус</Label>
            <select
              id="status"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="draft">Черновик</option>
              <option value="published">Опубликован</option>
              <option value="archived">Архив</option>
            </select>
          </div>

          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={onClose}>
              Отмена
            </Button>
            <Button type="submit" variant="neon" disabled={isLoading}>
              {isLoading ? 'Сохранение...' : hackathon ? 'Сохранить' : 'Создать'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

