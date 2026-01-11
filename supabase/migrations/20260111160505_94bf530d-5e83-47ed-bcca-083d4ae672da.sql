-- Fix appointments table RLS policies - restrict SELECT and UPDATE to admins only
-- Keep INSERT open for public booking

-- Drop the overly permissive policies
DROP POLICY IF EXISTS "Agendamentos podem ser lidos por token" ON public.appointments;
DROP POLICY IF EXISTS "Agendamentos podem ser atualizados" ON public.appointments;

-- Create admin-only SELECT policy
CREATE POLICY "Admins can view appointments" 
ON public.appointments 
FOR SELECT 
TO authenticated
USING (EXISTS (SELECT 1 FROM public.admin_profiles WHERE user_id = auth.uid()));

-- Create admin-only UPDATE policy
CREATE POLICY "Admins can update appointments" 
ON public.appointments 
FOR UPDATE 
TO authenticated
USING (EXISTS (SELECT 1 FROM public.admin_profiles WHERE user_id = auth.uid()));

-- Note: The INSERT policy "Agendamentos podem ser criados" remains with WITH CHECK (true)
-- to allow public booking form submissions