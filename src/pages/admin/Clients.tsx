import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Loader2, User, Phone, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-500/20 text-yellow-500',
  confirmed: 'bg-green-500/20 text-green-500',
  cancelled: 'bg-red-500/20 text-red-500',
  completed: 'bg-blue-500/20 text-blue-500',
};

const AdminClients = () => {
  const [selectedCollaborator, setSelectedCollaborator] = useState<string>('all');

  const { data: collaborators } = useQuery({
    queryKey: ['admin-collaborators-list'],
    queryFn: async () => {
      const { data, error } = await supabase.from('collaborators').select('id, name').eq('is_active', true);
      if (error) throw error;
      return data;
    },
  });

  const { data: appointments, isLoading } = useQuery({
    queryKey: ['admin-clients-appointments', selectedCollaborator],
    queryFn: async () => {
      let query = supabase
        .from('appointments')
        .select(`
          *,
          customer:customers(*),
          collaborator:collaborators(*),
          service:services(*)
        `)
        .order('appointment_date', { ascending: false });
      
      if (selectedCollaborator !== 'all') {
        query = query.eq('collaborator_id', selectedCollaborator);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });

  // Group appointments by customer
  const customerMap = new Map();
  appointments?.forEach(apt => {
    const customerId = apt.customer?.id;
    if (customerId) {
      if (!customerMap.has(customerId)) {
        customerMap.set(customerId, {
          customer: apt.customer,
          appointments: []
        });
      }
      customerMap.get(customerId).appointments.push(apt);
    }
  });

  const customers = Array.from(customerMap.values());

  if (isLoading) {
    return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">Clientes</h1>
          <p className="text-muted-foreground mt-1">Clientes agrupados por colaborador</p>
        </div>
        <Select value={selectedCollaborator} onValueChange={setSelectedCollaborator}>
          <SelectTrigger className="w-48 bg-input border-border">
            <SelectValue placeholder="Filtrar por profissional" />
          </SelectTrigger>
          <SelectContent className="bg-popover border-border">
            <SelectItem value="all">Todos os profissionais</SelectItem>
            {collaborators?.map((c) => (
              <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {customers.map(({ customer, appointments }) => (
          <Card key={customer.id} className="bg-card border-border">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                  <User className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-lg">{customer.name}</CardTitle>
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <Phone className="h-3 w-3" /> {customer.phone}
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-3">
                {appointments.length} agendamento(s)
              </p>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {appointments.slice(0, 5).map((apt: any) => (
                  <div key={apt.id} className={`p-2 rounded border-l-2 ${
                    apt.status === 'confirmed' ? 'border-l-green-500 bg-green-500/5' :
                    apt.status === 'cancelled' ? 'border-l-red-500 bg-red-500/5' :
                    apt.status === 'completed' ? 'border-l-blue-500 bg-blue-500/5' :
                    'border-l-yellow-500 bg-yellow-500/5'
                  }`}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-1 text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {format(new Date(apt.appointment_date), 'dd/MM', { locale: ptBR })} às {apt.appointment_time.slice(0, 5)}
                      </span>
                      <Badge variant="outline" className={`text-xs ${statusColors[apt.status]}`}>
                        {apt.status === 'pending' ? 'Pend.' : apt.status === 'confirmed' ? 'Conf.' : apt.status === 'cancelled' ? 'Canc.' : 'Conc.'}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {apt.service?.name} • {apt.collaborator?.name}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
        {!customers.length && (
          <Card className="bg-card border-border col-span-full">
            <CardContent className="py-12 text-center text-muted-foreground">
              Nenhum cliente encontrado
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default AdminClients;
