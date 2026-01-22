import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const useBanners = () => {
  return useQuery({
    queryKey: ['banners'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('banners')
        .select('*')
        .eq('is_active', true)
        .order('display_order');
      if (error) throw error;
      return data;
    },
  });
};

export const useAboutUs = () => {
  return useQuery({
    queryKey: ['about_us'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('about_us')
        .select('*')
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
};

export const useServices = () => {
  return useQuery({
    queryKey: ['services'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .eq('is_active', true)
        .order('display_order');
      if (error) throw error;
      return data;
    },
  });
};

export const useCollaborators = () => {
  return useQuery({
    queryKey: ['collaborators'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('collaborators')
        .select('*')
        .eq('is_active', true)
        .order('display_order');
      if (error) throw error;
      return data;
    },
  });
};

export const useLocation = () => {
  return useQuery({
    queryKey: ['location'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('location')
        .select('*')
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
};

// For admin pages - requires authentication
export const useSettings = () => {
  return useQuery({
    queryKey: ['settings'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('settings')
        .select('*')
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
};

// For public pages - uses the secure view that only exposes non-sensitive data
export const usePublicSettings = () => {
  return useQuery({
    queryKey: ['public_settings'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('public_settings' as any)
        .select('*')
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data as unknown as { 
        id: string; 
        barbershop_name: string; 
        logo_url: string | null; 
        created_at: string; 
        updated_at: string; 
      } | null;
    },
  });
};

export const useCollaboratorSchedules = (collaboratorId: string | null, dayOfWeek: number) => {
  return useQuery({
    queryKey: ['collaborator_schedules', collaboratorId, dayOfWeek],
    queryFn: async () => {
      if (!collaboratorId) return [];
      const { data, error } = await supabase
        .from('collaborator_schedules')
        .select('*')
        .eq('collaborator_id', collaboratorId)
        .eq('day_of_week', dayOfWeek)
        .eq('is_active', true);
      if (error) throw error;
      return data;
    },
    enabled: !!collaboratorId,
  });
};

// Uses Edge Function to check availability - prevents direct public access to appointments table
export const useExistingAppointments = (collaboratorId: string | null, date: string) => {
  return useQuery({
    queryKey: ['appointments', collaboratorId, date],
    queryFn: async () => {
      if (!collaboratorId || !date) return [];
      
      const { data, error } = await supabase.functions.invoke('check-availability', {
        body: { collaboratorId, date }
      });
      
      if (error) throw error;
      
      // Map the response to match expected format
      return data?.bookedTimes?.map((time: string) => ({ appointment_time: time })) || [];
    },
    enabled: !!collaboratorId && !!date,
  });
};
