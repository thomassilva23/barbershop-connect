import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Calendar, Users, Wrench, Clock } from 'lucide-react';

const AdminDashboard = () => {
  const { data: stats } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const [appointments, collaborators, services, todayAppointments] = await Promise.all([
        supabase.from('appointments').select('id', { count: 'exact' }),
        supabase.from('collaborators').select('id', { count: 'exact' }).eq('is_active', true),
        supabase.from('services').select('id', { count: 'exact' }).eq('is_active', true),
        supabase.from('appointments').select('id', { count: 'exact' })
          .eq('appointment_date', new Date().toISOString().split('T')[0])
          .neq('status', 'cancelled'),
      ]);
      
      return {
        totalAppointments: appointments.count || 0,
        activeCollaborators: collaborators.count || 0,
        activeServices: services.count || 0,
        todayAppointments: todayAppointments.count || 0,
      };
    },
  });

  const statCards = [
    { label: 'Agendamentos Hoje', value: stats?.todayAppointments || 0, icon: Clock, color: 'text-primary' },
    { label: 'Total de Agendamentos', value: stats?.totalAppointments || 0, icon: Calendar, color: 'text-blue-500' },
    { label: 'Colaboradores Ativos', value: stats?.activeCollaborators || 0, icon: Users, color: 'text-green-500' },
    { label: 'Serviços Ativos', value: stats?.activeServices || 0, icon: Wrench, color: 'text-purple-500' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Visão geral da sua barbearia</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.label} className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.label}
              </CardTitle>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default AdminDashboard;
