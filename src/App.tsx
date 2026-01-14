import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { AuthProvider } from "@/hooks/useAuth";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import AdminLayout from "./components/admin/AdminLayout";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminBanners from "./pages/admin/Banners";
import AdminAboutUs from "./pages/admin/AboutUs";
import AdminServices from "./pages/admin/Services";
import AdminCollaborators from "./pages/admin/Collaborators";
import AdminAppointments from "./pages/admin/Appointments";
import AdminClients from "./pages/admin/Clients";
import AdminLocation from "./pages/admin/Location";
import AdminSettings from "./pages/admin/Settings";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="banners" element={<AdminBanners />} />
                <Route path="sobre" element={<AdminAboutUs />} />
                <Route path="servicos" element={<AdminServices />} />
                <Route path="colaboradores" element={<AdminCollaborators />} />
                <Route path="agendamentos" element={<AdminAppointments />} />
                <Route path="clientes" element={<AdminClients />} />
                <Route path="localizacao" element={<AdminLocation />} />
                <Route path="configuracoes" element={<AdminSettings />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
