-- Remove permissive public INSERT policies for customers and appointments
-- These are now handled by the secure create-booking edge function

-- Drop the overly permissive policies
DROP POLICY IF EXISTS "Clientes podem se cadastrar" ON public.customers;
DROP POLICY IF EXISTS "Agendamentos podem ser criados" ON public.appointments;

-- Create new restrictive policies that only allow service role access
-- The edge function uses service role key to bypass RLS

-- For customers: Only admins can view (SELECT policy already exists)
-- No public INSERT - handled by edge function with service role

-- For appointments: Only admins can manage (existing policies cover this)
-- No public INSERT - handled by edge function with service role

-- Add policy comments for documentation
COMMENT ON TABLE public.customers IS 'Customer data - public inserts disabled, managed via create-booking edge function with rate limiting';
COMMENT ON TABLE public.appointments IS 'Appointment data - public inserts disabled, managed via create-booking edge function with rate limiting and validation';