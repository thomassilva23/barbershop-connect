import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Plus, Pencil, Trash2, Loader2, Clock } from 'lucide-react';

const daysOfWeek = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

const AdminCollaborators = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [selectedCollaborator, setSelectedCollaborator] = useState<any>(null);
  const [editingCollaborator, setEditingCollaborator] = useState<any>(null);
  const [formData, setFormData] = useState({ name: '', description: '', image_url: '', is_active: true });
  const [scheduleData, setScheduleData] = useState({ day_of_week: '1', start_time: '09:00', end_time: '18:00' });

  const { data: collaborators, isLoading } = useQuery({
    queryKey: ['admin-collaborators'],
    queryFn: async () => {
      const { data, error } = await supabase.from('collaborators').select('*').order('display_order');
      if (error) throw error;
      return data;
    },
  });

  const { data: schedules } = useQuery({
    queryKey: ['admin-schedules', selectedCollaborator?.id],
    queryFn: async () => {
      if (!selectedCollaborator) return [];
      const { data, error } = await supabase.from('collaborator_schedules').select('*').eq('collaborator_id', selectedCollaborator.id).order('day_of_week');
      if (error) throw error;
      return data;
    },
    enabled: !!selectedCollaborator,
  });

  const saveMutation = useMutation({
    mutationFn: async (data: any) => {
      if (editingCollaborator) {
        const { error } = await supabase.from('collaborators').update(data).eq('id', editingCollaborator.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('collaborators').insert({ ...data, display_order: (collaborators?.length || 0) + 1 });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-collaborators'] });
      queryClient.invalidateQueries({ queryKey: ['collaborators'] });
      toast({ title: editingCollaborator ? 'Colaborador atualizado!' : 'Colaborador criado!' });
      handleClose();
    },
    onError: () => {
      toast({ title: 'Erro ao salvar', variant: 'destructive' });
    },
  });

  const saveScheduleMutation = useMutation({
    mutationFn: async (data: any) => {
      const { error } = await supabase.from('collaborator_schedules').insert({
        collaborator_id: selectedCollaborator.id,
        day_of_week: parseInt(data.day_of_week),
        start_time: data.start_time,
        end_time: data.end_time,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-schedules'] });
      toast({ title: 'Horário adicionado!' });
      setScheduleData({ day_of_week: '1', start_time: '09:00', end_time: '18:00' });
    },
  });

  const deleteScheduleMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('collaborator_schedules').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-schedules'] });
      toast({ title: 'Horário removido!' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('collaborators').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-collaborators'] });
      queryClient.invalidateQueries({ queryKey: ['collaborators'] });
      toast({ title: 'Colaborador excluído!' });
    },
  });

  const handleClose = () => {
    setIsOpen(false);
    setEditingCollaborator(null);
    setFormData({ name: '', description: '', image_url: '', is_active: true });
  };

  const handleEdit = (collaborator: any) => {
    setEditingCollaborator(collaborator);
    setFormData({ name: collaborator.name, description: collaborator.description, image_url: collaborator.image_url || '', is_active: collaborator.is_active });
    setIsOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate(formData);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">Colaboradores</h1>
          <p className="text-muted-foreground mt-1">Gerencie a equipe e horários</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground gap-2">
              <Plus className="h-4 w-4" /> Novo Colaborador
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border">
            <DialogHeader>
              <DialogTitle>{editingCollaborator ? 'Editar Colaborador' : 'Novo Colaborador'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Nome</Label>
                <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required className="bg-input border-border" />
              </div>
              <div className="space-y-2">
                <Label>Descrição</Label>
                <Textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} required className="bg-input border-border" />
              </div>
              <div className="space-y-2">
                <Label>URL da Foto</Label>
                <Input value={formData.image_url} onChange={(e) => setFormData({ ...formData, image_url: e.target.value })} className="bg-input border-border" />
              </div>
              <div className="flex items-center gap-2">
                <Switch checked={formData.is_active} onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })} />
                <Label>Ativo</Label>
              </div>
              <div className="flex gap-2 justify-end">
                <Button type="button" variant="outline" onClick={handleClose}>Cancelar</Button>
                <Button type="submit" disabled={saveMutation.isPending}>
                  {saveMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Salvar'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {collaborators?.map((collaborator) => (
            <Card key={collaborator.id} className="bg-card border-border overflow-hidden">
              <div className="aspect-square overflow-hidden">
                <img 
                  src={collaborator.image_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400'} 
                  alt={collaborator.name} 
                  className="w-full h-full object-cover" 
                />
              </div>
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-foreground">{collaborator.name}</h3>
                  <div className={`px-2 py-0.5 rounded text-xs ${collaborator.is_active ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}`}>
                    {collaborator.is_active ? 'Ativo' : 'Inativo'}
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-3">{collaborator.description}</p>
                <div className="flex gap-1">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1 gap-1"
                    onClick={() => { setSelectedCollaborator(collaborator); setIsScheduleOpen(true); }}
                  >
                    <Clock className="h-3 w-3" /> Horários
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(collaborator)}><Pencil className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(collaborator.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Schedule Dialog */}
      <Dialog open={isScheduleOpen} onOpenChange={setIsScheduleOpen}>
        <DialogContent className="bg-card border-border max-w-md">
          <DialogHeader>
            <DialogTitle>Horários - {selectedCollaborator?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              <Select value={scheduleData.day_of_week} onValueChange={(v) => setScheduleData({ ...scheduleData, day_of_week: v })}>
                <SelectTrigger className="bg-input border-border"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  {daysOfWeek.map((day, i) => (
                    <SelectItem key={i} value={i.toString()}>{day}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input type="time" value={scheduleData.start_time} onChange={(e) => setScheduleData({ ...scheduleData, start_time: e.target.value })} className="bg-input border-border" />
              <Input type="time" value={scheduleData.end_time} onChange={(e) => setScheduleData({ ...scheduleData, end_time: e.target.value })} className="bg-input border-border" />
            </div>
            <Button onClick={() => saveScheduleMutation.mutate(scheduleData)} className="w-full gap-2" disabled={saveScheduleMutation.isPending}>
              <Plus className="h-4 w-4" /> Adicionar Horário
            </Button>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {schedules?.map((schedule) => (
                <div key={schedule.id} className="flex items-center justify-between p-2 bg-muted rounded">
                  <span className="text-sm">{daysOfWeek[schedule.day_of_week]}: {schedule.start_time.slice(0,5)} - {schedule.end_time.slice(0,5)}</span>
                  <Button variant="ghost" size="icon" onClick={() => deleteScheduleMutation.mutate(schedule.id)}>
                    <Trash2 className="h-3 w-3 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminCollaborators;
