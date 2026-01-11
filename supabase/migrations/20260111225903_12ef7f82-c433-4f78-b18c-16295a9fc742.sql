-- Remove overly permissive policies that allow anyone to read/update appointments
-- The admin policies already provide proper access control

-- Drop the permissive SELECT policy (if it exists)
DROP POLICY IF EXISTS "Agendamentos podem ser lidos por token" ON public.appointments;

-- Drop the permissive UPDATE policy (if it exists)
DROP POLICY IF EXISTS "Agendamentos podem ser atualizados" ON public.appointments;

-- Note: "Agendamentos podem ser criados" INSERT policy is kept for public booking functionality