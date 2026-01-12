import { useState } from 'react';
import { Navigate, Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Scissors, 
  Image, 
  Info, 
  Users, 
  Calendar, 
  MapPin, 
  Settings,
  LogOut,
  Menu,
  X,
  Wrench,
  UserCheck
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

const sidebarLinks = [
  { href: '/admin', label: 'Dashboard', icon: Scissors },
  { href: '/admin/banners', label: 'Banners', icon: Image },
  { href: '/admin/sobre', label: 'Sobre Nós', icon: Info },
  { href: '/admin/servicos', label: 'Serviços', icon: Wrench },
  { href: '/admin/colaboradores', label: 'Colaboradores', icon: Users },
  { href: '/admin/agendamentos', label: 'Agendamentos', icon: Calendar },
  { href: '/admin/clientes', label: 'Clientes', icon: UserCheck },
  { href: '/admin/localizacao', label: 'Localização', icon: MapPin },
  { href: '/admin/configuracoes', label: 'Configurações', icon: Settings },
];

const AdminLayout = () => {
  const { user, loading, signOut } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  // Check if the authenticated user is an admin using server-side RPC
  const { data: isAdmin, isLoading: isAdminLoading } = useQuery({
    queryKey: ['check-admin', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('check_admin_access');
      if (error) {
        console.error('Admin check failed');
        return false;
      }
      return data === true;
    },
    enabled: !!user,
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  if (loading || isAdminLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || !isAdmin) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-sidebar border-r border-sidebar-border transform transition-transform lg:translate-x-0 lg:static",
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex flex-col h-full">
          <div className="p-6 border-b border-sidebar-border">
            <div className="flex items-center justify-between">
              <Link to="/admin" className="flex items-center gap-2">
                <Scissors className="h-8 w-8 text-sidebar-primary" />
                <span className="font-display text-xl font-bold text-sidebar-foreground">Admin</span>
              </Link>
              <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-sidebar-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <ScrollArea className="flex-1 py-4">
            <nav className="px-3 space-y-1">
              {sidebarLinks.map((link) => {
                const isActive = location.pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    to={link.href}
                    onClick={() => setSidebarOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors",
                      isActive 
                        ? "bg-sidebar-primary text-sidebar-primary-foreground" 
                        : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                    )}
                  >
                    <link.icon className="h-5 w-5" />
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </ScrollArea>

          <div className="p-4 border-t border-sidebar-border">
            <Button 
              variant="ghost" 
              className="w-full justify-start gap-2 text-sidebar-foreground hover:bg-sidebar-accent"
              onClick={signOut}
            >
              <LogOut className="h-5 w-5" />
              Sair
            </Button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-h-screen">
        <header className="sticky top-0 z-30 bg-background/95 backdrop-blur border-b border-border px-4 py-3 lg:px-6">
          <div className="flex items-center justify-between">
            <button 
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-foreground"
            >
              <Menu className="h-6 w-6" />
            </button>
            <div className="flex items-center gap-4">
              <a 
                href="/" 
                target="_blank" 
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                Ver site →
              </a>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
