import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Check, X, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-500/20 text-yellow-500 border-yellow-500/50',
  confirmed: 'bg-green-500/20 text-green-500 border-green-500/50',
  cancelled: 'bg-red-500/20 text-red-500 border-red-500/50',
  completed: 'bg-blue-500/20 text-blue-500 border-blue-500/50',
};

const statusLabels: Record<string, string> = {
  pending: 'Pendente',
  confirmed: 'Confirmado',
  cancelled: 'Cancelado',
  completed: 'Concluído',
};

const AdminAppointments = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const { data: appointments, isLoading } = useQuery({
    queryKey: ['admin-appointments'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('appointments')
        .select(`
          *,
          customer:customers(*),
          collaborator:collaborators(*),
          service:services(*)
        `)
        .order('appointment_date', { ascending: false })
        .order('appointment_time', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from('appointments').update({ status }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-appointments'] });
      toast({ title: 'Status atualizado!' });
    },
  });

  const filteredAppointments = appointments?.filter(a => 
    statusFilter === 'all' || a.status === statusFilter
  );

  if (isLoading) {
    return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">Agendamentos</h1>
          <p className="text-muted-foreground mt-1">Gerencie todos os agendamentos</p>
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40 bg-input border-border">
            <SelectValue placeholder="Filtrar status" />
          </SelectTrigger>
          <SelectContent className="bg-popover border-border">
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="pending">Pendentes</SelectItem>
            <SelectItem value="confirmed">Confirmados</SelectItem>
            <SelectItem value="cancelled">Cancelados</SelectItem>
            <SelectItem value="completed">Concluídos</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        {filteredAppointments?.map((appointment) => (
          <Card key={appointment.id} className={`bg-card border-l-4 ${
            appointment.status === 'confirmed' ? 'border-l-green-500' :
            appointment.status === 'cancelled' ? 'border-l-red-500' :
            appointment.status === 'completed' ? 'border-l-blue-500' :
            'border-l-yellow-500'
          }`}>
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-semibold text-foreground">{appointment.customer?.name}</h3>
                    <Badge variant="outline" className={statusColors[appointment.status]}>
                      {statusLabels[appointment.status]}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm text-muted-foreground">
                    <div>
                      <span className="block text-xs text-muted-foreground/70">Data</span>
                      {format(new Date(appointment.appointment_date), 'dd/MM/yyyy', { locale: ptBR })}
                    </div>
                    <div>
                      <span className="block text-xs text-muted-foreground/70">Horário</span>
                      {appointment.appointment_time.slice(0, 5)}
                    </div>
                    <div>
                      <span className="block text-xs text-muted-foreground/70">Serviço</span>
                      {appointment.service?.name}
                    </div>
                    <div>
                      <span className="block text-xs text-muted-foreground/70">Profissional</span>
                      {appointment.collaborator?.name}
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">Tel: {appointment.customer?.phone}</p>
                </div>
                {appointment.status === 'pending' && (
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      className="bg-green-600 hover:bg-green-700 gap-1"
                      onClick={() => updateStatusMutation.mutate({ id: appointment.id, status: 'confirmed' })}
                    >
                      <Check className="h-4 w-4" /> Confirmar
                    </Button>
                    <Button 
                      size="sm" 
                      variant="destructive"
                      className="gap-1"
                      onClick={() => updateStatusMutation.mutate({ id: appointment.id, status: 'cancelled' })}
                    >
                      <X className="h-4 w-4" /> Cancelar
                    </Button>
                  </div>
                )}
                {appointment.status === 'confirmed' && (
                  <Button 
                    size="sm" 
                    variant="outline"
                    className="gap-1"
                    onClick={() => updateStatusMutation.mutate({ id: appointment.id, status: 'completed' })}
                  >
                    <Check className="h-4 w-4" /> Concluir
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
        {!filteredAppointments?.length && (
          <Card className="bg-card border-border">
            <CardContent className="py-12 text-center text-muted-foreground">
              Nenhum agendamento encontrado
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default AdminAppointments;
